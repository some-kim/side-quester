-- Run once, after schema.sql, social.sql and voting.sql. Adds the Steps + Core
-- fitness challenge. Money challenges and everything logged in them stay as they are.
alter table public.challenges add column step_target integer check(step_target between 1000 and 100000);
alter table public.challenges add column core_goal integer check(core_goal between 1 and 366);
alter table public.challenges drop constraint challenges_format_check;
alter table public.challenges add constraint challenges_format_check check(format in ('income','first1000','streams','business90','consistent','fitness'));
alter table public.challenges add constraint fitness_goals check(format<>'fitness' or (step_target is not null and core_goal is not null and ends_on-starts_on<366 and core_goal<=ends_on-starts_on+1));

-- One row per person per day. A plank hold is optional and only counts for side awards.
create table public.fitness_days(
 challenge_id uuid not null references public.challenges(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 steps integer not null check(steps between 0 and 200000),
 core boolean not null default false,
 plank_seconds integer check(plank_seconds between 1 and 7200),
 primary key(challenge_id,user_id,day)
);
alter table public.fitness_days enable row level security;

-- Days can be filled in or fixed until two days after the challenge ends.
create function public.can_log_fitness(cid uuid,p_day date) returns boolean
language sql stable security definer set search_path = '' as $$
 select public.is_challenge_member(cid) and exists(
  select 1 from public.challenges c where c.id=cid and c.format='fitness' and p_day between c.starts_on and c.ends_on
  and p_day<=(now() at time zone 'America/New_York')::date and (now() at time zone 'America/New_York')::date<=c.ends_on+2
 );
$$;
revoke all on function public.can_log_fitness(uuid,date) from public,anon;
grant execute on function public.can_log_fitness(uuid,date) to authenticated;
create policy members_read_fitness on public.fitness_days for select to authenticated using(public.is_challenge_member(challenge_id));
create policy own_fitness_insert on public.fitness_days for insert to authenticated with check(user_id=auth.uid() and public.can_log_fitness(challenge_id,day));
create policy own_fitness_update on public.fitness_days for update to authenticated using(user_id=auth.uid() and public.can_log_fitness(challenge_id,day)) with check(user_id=auth.uid() and public.can_log_fitness(challenge_id,day));
revoke all on public.fitness_days from anon,authenticated;
grant select,insert,update on public.fitness_days to authenticated;

create function public.create_fitness_challenge(p_name text,p_start date,p_end date,p_display_name text,p_step_target integer,p_core_goal integer,p_rules text,p_prizes text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
 if auth.uid() is null then raise exception 'Sign in first'; end if;
 insert into public.challenges(name,starts_on,ends_on,owner_id,format,step_target,core_goal,rules_text,prize_text)
 values(trim(p_name),p_start,p_end,auth.uid(),'fitness',p_step_target,p_core_goal,nullif(trim(p_rules),''),nullif(trim(p_prizes),'')) returning id into cid;
 insert into public.memberships(challenge_id,user_id,display_name) values(cid,auth.uid(),trim(p_display_name));
 return cid;
end $$;
revoke all on function public.create_fitness_challenge(text,date,date,text,integer,integer,text,text) from public,anon;
grant execute on function public.create_fitness_challenge(text,date,date,text,integer,integer,text,text) to authenticated;

-- Same checks as voting.sql, plus the fitness ones, when a group votes on new dates.
create or replace function public.check_challenge_dates(cid uuid,p_start date,p_end date) returns void
language plpgsql stable security definer set search_path = '' as $$
declare c public.challenges; today date := (now() at time zone 'America/New_York')::date;
begin
 select * into c from public.challenges where id=cid;
 if p_start is null or p_end is null or p_end<p_start then raise exception 'Choose valid start and end dates.'; end if;
 if p_start<>c.starts_on and today>=c.starts_on then raise exception 'The start date cannot change after the challenge has started.'; end if;
 if p_end<>c.ends_on and p_end<today then raise exception 'The new end date cannot be in the past.'; end if;
 if c.format='business90' and p_end-p_start<>89 then raise exception 'The 90-day sprint must stay 90 days long.'; end if;
 if exists(select 1 from public.entries e where e.challenge_id=cid and e.earned_on not between p_start and p_end) then
  raise exception 'Some logged income falls outside those dates.';
 end if;
 if c.format='fitness' then
  if p_end-p_start>=366 then raise exception 'A fitness challenge can last up to one year.'; end if;
  if p_end-p_start+1<c.core_goal then raise exception 'That is shorter than the goal of % core days.',c.core_goal; end if;
  if exists(select 1 from public.fitness_days f where f.challenge_id=cid and f.day not between p_start and p_end) then
   raise exception 'Some logged days fall outside those dates.';
  end if;
 end if;
end $$;
notify pgrst, 'reload schema';
