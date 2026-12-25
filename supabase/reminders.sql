-- Run once, after schema.sql and social.sql. Emails money challenge members who have not checked in: two days
-- before each 14-day period closes, and again on its last day.
-- Uses Brevo. Save the key and sender in Supabase Vault first (see README);
-- never paste them into this file.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net;
create schema if not exists private;
revoke all on schema private from public,anon,authenticated;

alter table public.memberships add column email_reminders boolean not null default true;
create function public.set_email_reminders(p_challenge uuid,p_on boolean) returns void
language sql security definer set search_path = '' as $$
 update public.memberships set email_reminders=p_on where challenge_id=p_challenge and user_id=auth.uid();
$$;
revoke all on function public.set_email_reminders(uuid,boolean) from public,anon;
grant execute on function public.set_email_reminders(uuid,boolean) to authenticated;

create table private.reminder_log(
 challenge_id uuid not null references public.challenges(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 due_on date not null,
 days_left integer not null,
 primary key(challenge_id,user_id,due_on,days_left)
);

create function private.send_email(p_to text,p_subject text,p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare api_key text; sender text;
begin
 select decrypted_secret into api_key from vault.decrypted_secrets where name='brevo_api_key';
 select decrypted_secret into sender from vault.decrypted_secrets where name='reminder_sender';
 if api_key is null or sender is null then raise exception 'Add brevo_api_key and reminder_sender to Vault first.'; end if;
 perform net.http_post(
  url:='https://api.brevo.com/v3/smtp/email',
  headers:=jsonb_build_object('api-key',api_key,'Content-Type','application/json'),
  body:=jsonb_build_object('sender',jsonb_build_object('name','SideQuest','email',sender),
   'to',jsonb_build_array(jsonb_build_object('email',p_to)),'subject',p_subject,'textContent',p_body)
 );
end $$;

create function private.send_checkin_reminders(p_today date default (now() at time zone 'America/New_York')::date) returns integer
language plpgsql security definer set search_path = '' as $$
declare r record; sent integer := 0;
begin
 for r in
  with open_periods as (
   select c.id,c.name,(p_today-c.starts_on)/14+1 as period,
    least(c.starts_on+((p_today-c.starts_on)/14+1)*14-1,c.ends_on) as due_on
   from public.challenges c where p_today between c.starts_on and c.ends_on and c.format<>'fitness'
  )
  select o.*,m.user_id,m.display_name,u.email,o.due_on-p_today as days_left,
   (select count(*) from public.memberships x where x.challenge_id=o.id) as members,
   (select count(*) from public.checkins k where k.challenge_id=o.id and k.period=o.period) as done
  from open_periods o
  join public.memberships m on m.challenge_id=o.id and m.email_reminders
  join auth.users u on u.id=m.user_id and u.email is not null
  where o.due_on-p_today in (0,2)
   and not exists(select 1 from public.checkins k where k.challenge_id=o.id and k.user_id=m.user_id and k.period=o.period)
 loop
  insert into private.reminder_log values(r.id,r.user_id,r.due_on,r.days_left) on conflict do nothing;
  if found then
   perform private.send_email(r.email,
    'Your '||r.name||' check-in is due '||case when r.days_left=0 then 'today' else to_char(r.due_on,'FMMon FMDD') end,
    'Hi '||r.display_name||','||E'\n\n'||r.done||' of '||r.members||' members have checked in to '||r.name||'. Yours is still pending.'||E'\n\n'
    ||'Log anything you have earned, then submit your check-in: https://side-quester-d7b.pages.dev'||E'\n\n'
    ||'To stop these emails, turn off reminders on the check-in card in the app.');
   sent := sent+1;
  end if;
 end loop;
 return sent;
end $$;

-- Every day at 16:00 UTC: 11am Eastern in winter, noon in summer.
select cron.schedule('sidequest-checkin-reminders','0 16 * * *','select private.send_checkin_reminders()');
