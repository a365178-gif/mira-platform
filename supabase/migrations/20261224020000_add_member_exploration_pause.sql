create function public.set_member_exploration_paused(p_paused boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;
  select profile.status into v_status
  from public.profiles profile where profile.id = auth.uid() for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'Member profile not found';
  end if;
  if v_status = 'suspended' or v_status = 'draft' then
    raise exception using errcode = '42501', message = 'This account cannot change exploration visibility';
  end if;
  if p_paused is false and not private.is_verified_adult(auth.uid()) then
    raise exception using errcode = '42501', message = 'Current adult verification required';
  end if;
  update public.profiles set status = case when p_paused then 'paused'::public.profile_status else 'active'::public.profile_status end
  where id = auth.uid();
  return case when p_paused then 'paused' else 'active' end;
end;
$$;
revoke all on function public.set_member_exploration_paused(boolean) from public, anon;
grant execute on function public.set_member_exploration_paused(boolean) to authenticated;
