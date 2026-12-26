create or replace function public.update_current_member_profile(
  p_display_name text,
  p_bio text,
  p_interests text[],
  p_routine text,
  p_gender text,
  p_interested_in text,
  p_intention text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_interests text[] := coalesce(p_interests, '{}'::text[]);
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;

  if p_display_name is null
    or char_length(btrim(p_display_name)) not between 2 and 20
    or (p_bio is not null and char_length(p_bio) > 500)
    or cardinality(v_interests) > 10
    or (p_routine is not null and char_length(p_routine) > 240) then
    raise exception using errcode = '22023', message = 'Invalid member profile';
  end if;

  if exists (
    select 1 from unnest(v_interests) as interest
    where interest is null or btrim(interest) = ''
  ) then
    raise exception using errcode = '22023', message = 'Invalid member interests';
  end if;

  if nullif(btrim(p_gender), '') is not null
    and nullif(btrim(p_gender), '') not in ('女性', '男性', '非二元性別', '暫不透露') then
    raise exception using errcode = '22023', message = 'Invalid member gender';
  end if;

  if nullif(btrim(p_interested_in), '') is not null
    and nullif(btrim(p_interested_in), '') not in ('女性', '男性', '不限性別') then
    raise exception using errcode = '22023', message = 'Invalid member preference';
  end if;

  if nullif(btrim(p_intention), '') is not null
    and nullif(btrim(p_intention), '') not in ('認真交往', '先從朋友開始', '拓展社交', '尚未確定') then
    raise exception using errcode = '22023', message = 'Invalid member intention';
  end if;

  update public.profiles
  set display_name = btrim(p_display_name),
      bio = nullif(btrim(p_bio), ''),
      interests = v_interests,
      routine = nullif(btrim(p_routine), '')
  where id = v_user_id;

  if not found then
    raise exception using errcode = 'P0002', message = 'Member profile not found';
  end if;

  insert into public.member_private_details (user_id, gender, interested_in, intention)
  values (
    v_user_id,
    nullif(btrim(p_gender), ''),
    nullif(btrim(p_interested_in), ''),
    nullif(btrim(p_intention), '')
  )
  on conflict (user_id) do update
  set gender = excluded.gender,
      interested_in = excluded.interested_in,
      intention = excluded.intention;
end;
$$;

revoke all on function public.update_current_member_profile(text, text, text[], text, text, text, text)
  from public, anon;
grant execute on function public.update_current_member_profile(text, text, text[], text, text, text, text)
  to authenticated;
