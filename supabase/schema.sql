-- Run in a fresh Supabase project's SQL Editor. The browser/mobile client uses
-- only the public anon/publishable key, never a service-role secret.
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  invite_code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,16)),
  owner_id uuid not null references auth.users(id) on delete cascade
);
create table public.memberships (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 50),
  primary key(challenge_id,user_id)
);
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  category text not null check (category in ('Freelance','Reselling','Tutoring','Creatives','Gig work','Business','Investment profit','Other')),
  earned_on date not null,
  gross_cents integer not null check (gross_cents >= 0 and gross_cents <= 100000000),
  expense_cents integer not null check (expense_cents >= 0 and expense_cents <= 100000000),
  proof_kept boolean not null default false,
  created_at timestamptz not null default now(),
  check (gross_cents > 0 or expense_cents > 0)
);
create table public.checkins (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  period integer not null check (period > 0),
  primary key(challenge_id,user_id,period)
);
create index entries_challenge_date on public.entries(challenge_id,earned_on);
alter table public.challenges enable row level security;
alter table public.memberships enable row level security;
alter table public.entries enable row level security;
alter table public.checkins enable row level security;

create function public.is_challenge_member(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.memberships m where m.challenge_id=cid and m.user_id=auth.uid());
$$;
revoke all on function public.is_challenge_member(uuid) from public;
grant execute on function public.is_challenge_member(uuid) to authenticated;
create policy member_challenges on public.challenges for select to authenticated using(public.is_challenge_member(id));
create policy member_members on public.memberships for select to authenticated using(public.is_challenge_member(challenge_id));
create policy member_entries on public.entries for select to authenticated using(public.is_challenge_member(challenge_id));
create policy own_entry_insert on public.entries for insert to authenticated with check (
 user_id=auth.uid() and public.is_challenge_member(challenge_id)
 and exists(select 1 from public.challenges c where c.id=challenge_id and earned_on between c.starts_on and c.ends_on)
 and earned_on<=(now() at time zone 'America/New_York')::date
);
create policy own_entry_delete on public.entries for delete to authenticated using(user_id=auth.uid() and public.is_challenge_member(challenge_id));
create policy member_checkins on public.checkins for select to authenticated using(public.is_challenge_member(challenge_id));
create policy own_checkins on public.checkins for insert to authenticated with check (
 user_id=auth.uid() and public.is_challenge_member(challenge_id)
 and exists(select 1 from public.challenges c where c.id=challenge_id and (now() at time zone 'America/New_York')::date between c.starts_on and c.ends_on and period=(((now() at time zone 'America/New_York')::date-c.starts_on)/14)+1)
);
create function public.create_challenge(p_name text,p_start date,p_end date,p_display_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
 if auth.uid() is null then raise exception 'Sign in first'; end if;
 insert into public.challenges(name,starts_on,ends_on,owner_id) values(trim(p_name),p_start,p_end,auth.uid()) returning id into cid;
 insert into public.memberships(challenge_id,user_id,display_name) values(cid,auth.uid(),trim(p_display_name));
 return cid;
end $$;
create function public.join_challenge(p_code text,p_display_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
 if auth.uid() is null then raise exception 'Sign in first'; end if;
 select id into cid from public.challenges where invite_code=upper(trim(p_code));
 if cid is null then raise exception 'Invalid invite code'; end if;
 insert into public.memberships(challenge_id,user_id,display_name) values(cid,auth.uid(),trim(p_display_name)) on conflict do nothing;
 return cid;
end $$;
revoke all on function public.create_challenge(text,date,date,text) from public;
revoke all on function public.join_challenge(text,text) from public;
grant execute on function public.create_challenge(text,date,date,text) to authenticated;
grant execute on function public.join_challenge(text,text) to authenticated;
-- Table privileges: RLS above additionally restricts rows.
revoke all on public.challenges,public.memberships,public.entries,public.checkins from anon;
grant select on public.challenges,public.memberships,public.entries,public.checkins to authenticated;
grant insert,delete on public.entries to authenticated;
grant insert on public.checkins to authenticated;
