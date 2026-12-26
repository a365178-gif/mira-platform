create function private.guard_member_message_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_recent_count integer;
begin
  if auth.uid() is null or new.user_id <> auth.uid() then
    raise exception using errcode = '42501', message = 'Message sender must be the authenticated member';
  end if;

  -- Serialize each sender's sends so concurrent requests cannot bypass the limit.
  perform 1 from public.profiles profile where profile.id = new.user_id for update;
  select count(*)::integer into v_recent_count
  from public.match_room_messages message
  where message.user_id = new.user_id
    and message.created_at > statement_timestamp() - interval '1 minute';

  if v_recent_count >= 30 then
    raise exception using errcode = '54000', message = 'Message rate limit reached';
  end if;

  return new;
end;
$$;

revoke all on function private.guard_member_message_rate_limit() from public, anon, authenticated;
create trigger match_room_messages_rate_limit
  before insert on public.match_room_messages
  for each row execute function private.guard_member_message_rate_limit();
