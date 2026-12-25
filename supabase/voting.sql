-- Run once, after schema.sql and social.sql.
-- Any member can propose new dates, rules or prizes. The change applies as soon
-- as more than half of the group's current members approve it.
create table public.change_proposals(
 id uuid primary key default gen_random_uuid(),
 challenge_id uuid not null references public.challenges(id) on delete cascade,
 proposer_id uuid not null references auth.users(id) on delete cascade,
 starts_on date not null,
 ends_on date not null check(ends_on>=starts_on),
 rules_text text check(char_length(rules_text)<=3000),
 prize_text text check(char_length(prize_text)<=1000),
 status text not null default 'open' check(status in ('open','approved','rejected','withdrawn')),
 created_at timestamptz not null default now()
);
create unique index one_open_proposal on public.change_proposals(challenge_id) where status='open';
create table public.proposal_votes(
 proposal_id uuid not null references public.change_proposals(id) on delete cascade,
 voter_id uuid not null references auth.users(id) on delete cascade,
 approve boolean not null,
 primary key(proposal_id,voter_id)
);
alter table public.change_proposals enable row level security;
alter table public.proposal_votes enable row level security;
create policy members_read_proposals on public.change_proposals for select to authenticated using(public.is_challenge_member(challenge_id));
create policy members_read_proposal_votes on public.proposal_votes for select to authenticated using(
 exists(select 1 from public.change_proposals p where p.id=proposal_id and public.is_challenge_member(p.challenge_id))
);
-- Reads only: every write goes through the functions below.
revoke all on public.change_proposals,public.proposal_votes from anon,authenticated;
grant select on public.change_proposals,public.proposal_votes to authenticated;

create function public.check_challenge_dates(cid uuid,p_start date,p_end date) returns void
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
end $$;

create function public.vote_on_change(p_proposal uuid,p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare p public.change_proposals; members integer; yes integer; no integer;
begin
 select * into p from public.change_proposals where id=p_proposal for update;
 if p.id is null or auth.uid() is null or not public.is_challenge_member(p.challenge_id) then raise exception 'Proposal not found.'; end if;
 if p.status<>'open' then raise exception 'Voting on this change has closed.'; end if;
 if p_approve is null then raise exception 'Choose approve or reject.'; end if;
 insert into public.proposal_votes values(p.id,auth.uid(),p_approve)
  on conflict(proposal_id,voter_id) do update set approve=excluded.approve;
 select count(*) into members from public.memberships where challenge_id=p.challenge_id;
 select count(*) filter(where v.approve),count(*) filter(where not v.approve) into yes,no
  from public.proposal_votes v join public.memberships m on m.user_id=v.voter_id and m.challenge_id=p.challenge_id
  where v.proposal_id=p.id;
 if yes*2>members then
  perform public.check_challenge_dates(p.challenge_id,p.starts_on,p.ends_on);
  update public.challenges set starts_on=p.starts_on,ends_on=p.ends_on,rules_text=p.rules_text,prize_text=p.prize_text where id=p.challenge_id;
  update public.change_proposals set status='approved' where id=p.id;
  return 'approved';
 elsif no*2>=members then
  update public.change_proposals set status='rejected' where id=p.id;
  return 'rejected';
 end if;
 return 'open';
end $$;

create function public.propose_change(p_challenge uuid,p_start date,p_end date,p_rules text,p_prizes text) returns text
language plpgsql security definer set search_path = '' as $$
declare c public.challenges; pid uuid; rules text := nullif(trim(p_rules),''); prizes text := nullif(trim(p_prizes),'');
begin
 if auth.uid() is null or not public.is_challenge_member(p_challenge) then raise exception 'Challenge not found.'; end if;
 select * into c from public.challenges where id=p_challenge for update;
 -- An abandoned vote should not block the group forever.
 update public.change_proposals set status='withdrawn' where challenge_id=p_challenge and status='open' and created_at<now()-interval '14 days';
 if exists(select 1 from public.change_proposals where challenge_id=p_challenge and status='open') then raise exception 'Finish the current vote before proposing another change.'; end if;
 perform public.check_challenge_dates(p_challenge,p_start,p_end);
 if p_start=c.starts_on and p_end=c.ends_on and rules is not distinct from c.rules_text and prizes is not distinct from c.prize_text then raise exception 'Change something first.'; end if;
 insert into public.change_proposals(challenge_id,proposer_id,starts_on,ends_on,rules_text,prize_text)
  values(p_challenge,auth.uid(),p_start,p_end,rules,prizes) returning id into pid;
 return public.vote_on_change(pid,true);
end $$;

create function public.withdraw_change(p_proposal uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
 update public.change_proposals set status='withdrawn' where id=p_proposal and proposer_id=auth.uid() and status='open';
 if not found then raise exception 'Only the person who proposed an open change can withdraw it.'; end if;
end $$;

revoke all on function public.check_challenge_dates(uuid,date,date) from public,anon,authenticated;
revoke all on function public.vote_on_change(uuid,boolean) from public,anon;
revoke all on function public.propose_change(uuid,date,date,text,text) from public,anon;
revoke all on function public.withdraw_change(uuid) from public,anon;
grant execute on function public.vote_on_change(uuid,boolean) to authenticated;
grant execute on function public.propose_change(uuid,date,date,text,text) to authenticated;
grant execute on function public.withdraw_change(uuid) to authenticated;
