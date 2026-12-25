-- Run once, after social.sql. Lets group members open receipts that were shared.
-- Receipts uploaded before this stay private until their owner shares them.
alter table public.entries add column proof_shared boolean not null default false;
grant update(proof_shared) on public.entries to authenticated;

create function public.can_view_shared_proof(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
 select array_length(string_to_array(object_name,'/'),1)=3 and exists(
  select 1 from public.entries e where e.id::text=split_part(object_name,'/',3)
  and e.challenge_id::text=split_part(object_name,'/',2)
  and e.user_id::text=split_part(object_name,'/',1)
  and e.proof_uploaded and e.proof_shared and public.is_challenge_member(e.challenge_id)
 );
$$;
revoke all on function public.can_view_shared_proof(text) from public;
grant execute on function public.can_view_shared_proof(text) to authenticated;
-- Viewing only. Uploading, replacing and deleting stay limited to the owner.
create policy shared_proof_read on storage.objects for select to authenticated using(bucket_id='proofs' and public.can_view_shared_proof(name));
notify pgrst, 'reload schema';
