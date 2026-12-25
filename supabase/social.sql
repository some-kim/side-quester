-- Run after schema.sql. Adds challenge formats, custom rules, comments,
-- quarterly ballots and owner-private proof attachments.
alter table public.challenges add column format text not null default 'income' check (format in ('income','first1000','streams','business90','consistent'));
alter table public.challenges add column rules_text text check (char_length(rules_text)<=3000);
alter table public.challenges add column prize_text text check (char_length(prize_text)<=1000);
alter table public.challenges add constraint business_sprint_duration check(format<>'business90' or ends_on-starts_on=89);
alter table public.entries add column proof_uploaded boolean not null default false;

drop function public.create_challenge(text,date,date,text);
create function public.create_challenge(p_name text,p_start date,p_end date,p_display_name text,p_format text,p_rules text,p_prizes text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
 if auth.uid() is null then raise exception 'Sign in first'; end if;
 insert into public.challenges(name,starts_on,ends_on,owner_id,format,rules_text,prize_text)
 values(trim(p_name),p_start,p_end,auth.uid(),p_format,nullif(trim(p_rules),''),nullif(trim(p_prizes),'')) returning id into cid;
 insert into public.memberships(challenge_id,user_id,display_name) values(cid,auth.uid(),trim(p_display_name));
 return cid;
end $$;
revoke all on function public.create_challenge(text,date,date,text,text,text,text) from public;
grant execute on function public.create_challenge(text,date,date,text,text,text,text) to authenticated;

create table public.entry_comments(
 id uuid primary key default gen_random_uuid(),
 challenge_id uuid not null references public.challenges(id) on delete cascade,
 entry_id uuid not null references public.entries(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 500),
 created_at timestamptz not null default now()
);
create index comments_group_entry on public.entry_comments(challenge_id,entry_id);
alter table public.entry_comments enable row level security;
create policy members_read_comments on public.entry_comments for select to authenticated using(public.is_challenge_member(challenge_id));
create policy members_write_own_comments on public.entry_comments for insert to authenticated with check(
 user_id=auth.uid() and public.is_challenge_member(challenge_id)
 and exists(select 1 from public.entries e where e.id=entry_id and e.challenge_id=entry_comments.challenge_id)
);
create policy members_delete_own_comments on public.entry_comments for delete to authenticated using(user_id=auth.uid() and public.is_challenge_member(challenge_id));
revoke all on public.entry_comments from anon;
grant select,insert,delete on public.entry_comments to authenticated;

create table public.award_votes(
 challenge_id uuid not null references public.challenges(id) on delete cascade,
 quarter text not null check(quarter ~ '^[0-9]{4}-Q[1-4]$'),
 category text not null check(category in ('creative','helpful','resourceful')),
 voter_id uuid not null references auth.users(id) on delete cascade,
 nominee_id uuid not null references auth.users(id) on delete cascade,
 check(voter_id<>nominee_id),
 primary key(challenge_id,quarter,category,voter_id)
);
alter table public.award_votes enable row level security;
create policy members_read_votes on public.award_votes for select to authenticated using(public.is_challenge_member(challenge_id));
create policy members_vote on public.award_votes for insert to authenticated with check(
 voter_id=auth.uid() and public.is_challenge_member(challenge_id)
 and exists(select 1 from public.memberships m where m.challenge_id=award_votes.challenge_id and m.user_id=nominee_id)
 and quarter=to_char(now() at time zone 'America/New_York','YYYY-"Q"Q')
 and exists(select 1 from public.challenges c where c.id=challenge_id and (now() at time zone 'America/New_York')::date between c.starts_on and c.ends_on)
);
create policy members_update_vote on public.award_votes for update to authenticated
 using(voter_id=auth.uid() and public.is_challenge_member(challenge_id))
 with check(
 voter_id=auth.uid() and public.is_challenge_member(challenge_id)
 and exists(select 1 from public.memberships m where m.challenge_id=award_votes.challenge_id and m.user_id=nominee_id)
 and quarter=to_char(now() at time zone 'America/New_York','YYYY-"Q"Q')
 and exists(select 1 from public.challenges c where c.id=challenge_id and (now() at time zone 'America/New_York')::date between c.starts_on and c.ends_on)
);
revoke all on public.award_votes from anon;
grant select,insert,update on public.award_votes to authenticated;

-- Private verification files: opaque path user_id/challenge_id/entry_id.
-- Only the uploader may upload/read/delete; proof status is visible to the group.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('proofs','proofs',false,5242880,array['image/jpeg','image/png','application/pdf'])
 on conflict(id) do nothing;
create function public.own_proof_path(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
 select auth.uid()::text=split_part(object_name,'/',1) and exists(
  select 1 from public.entries e where e.id::text=split_part(object_name,'/',3)
  and e.challenge_id::text=split_part(object_name,'/',2)
  and e.user_id=auth.uid() and public.is_challenge_member(e.challenge_id)
 ) and array_length(string_to_array(object_name,'/'),1)=3;
$$;
revoke all on function public.own_proof_path(text) from public;
grant execute on function public.own_proof_path(text) to authenticated;
create policy proof_read on storage.objects for select to authenticated using(bucket_id='proofs' and public.own_proof_path(name));
create policy proof_insert on storage.objects for insert to authenticated with check(bucket_id='proofs' and public.own_proof_path(name));
create policy proof_update on storage.objects for update to authenticated using(bucket_id='proofs' and public.own_proof_path(name)) with check(bucket_id='proofs' and public.own_proof_path(name));
create policy proof_delete on storage.objects for delete to authenticated using(bucket_id='proofs' and public.own_proof_path(name));
-- Only the author can change proof flags; other entry fields cannot be updated.
create policy own_entry_proof_update on public.entries for update to authenticated using(user_id=auth.uid() and public.is_challenge_member(challenge_id)) with check(user_id=auth.uid() and public.is_challenge_member(challenge_id));
revoke update on public.entries from authenticated;
grant update(proof_kept,proof_uploaded) on public.entries to authenticated;
