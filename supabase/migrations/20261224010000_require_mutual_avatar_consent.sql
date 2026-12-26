create table public.match_avatar_share_consents (
  match_id uuid not null references public.matches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  consented boolean not null,
  updated_at timestamptz not null default now(),
  primary key (match_id, user_id)
);

alter table public.match_avatar_share_consents enable row level security;
revoke all on public.match_avatar_share_consents from public, anon, authenticated;
grant select on public.match_avatar_share_consents to authenticated;

create policy match_avatar_consents_read_own
  on public.match_avatar_share_consents for select to authenticated
  using (user_id = (select auth.uid()));

create function private.match_avatar_is_shared(p_match_id uuid, p_owner_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select count(*) = 2
    from public.match_avatar_share_consents consent
    join public.matches match_row on match_row.id = consent.match_id
    where consent.match_id = p_match_id
      and consent.consented
      and match_row.status = 'active'
      and p_owner_id in (match_row.member_low, match_row.member_high)
      and public.current_user_can_explore();
$$;
revoke all on function private.match_avatar_is_shared(uuid, uuid) from public, anon, authenticated;
grant execute on function private.match_avatar_is_shared(uuid, uuid) to authenticated;

create function public.set_match_avatar_share_consent(p_match_id uuid, p_consented boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not public.current_user_can_explore() or not exists (
    select 1 from public.matches match_row
    join public.match_stage_progress progress on progress.match_id = match_row.id
    where match_row.id = p_match_id and match_row.status = 'active'
      and progress.unlocked_puzzles = 4
      and auth.uid() in (match_row.member_low, match_row.member_high)
  ) then
    raise exception using errcode = '42501', message = 'Active eligible match required';
  end if;
  insert into public.match_avatar_share_consents(match_id, user_id, consented)
  values (p_match_id, auth.uid(), p_consented)
  on conflict (match_id, user_id) do update
    set consented = excluded.consented, updated_at = statement_timestamp();
end;
$$;
revoke all on function public.set_match_avatar_share_consent(uuid, boolean) from public, anon;
grant execute on function public.set_match_avatar_share_consent(uuid, boolean) to authenticated;

-- Retain the existing room RPC and all legacy room data, but gate the avatar
-- storage path itself on two affirmative, current consents.
do $$
declare
  v_definition text;
  v_old text := 'case when v_progress.unlocked_puzzles >= 4 then to_jsonb(v_partner_profile.avatar_storage_path) else null end';
  v_new text := 'case when v_progress.unlocked_puzzles >= 4 and private.match_avatar_is_shared(p_match_id, v_partner_id) then to_jsonb(v_partner_profile.avatar_storage_path) else null end';
begin
  v_definition := pg_get_functiondef('public.get_match_room_state(uuid)'::regprocedure);
  if position(v_old in v_definition) = 0 then
    raise exception 'Could not safely locate avatar release condition in get_match_room_state';
  end if;
  execute replace(v_definition, v_old, v_new);
end;
$$;

drop policy if exists member_avatars_read_match_after_unlock on storage.objects;
create policy member_avatars_read_match_after_mutual_consent
  on storage.objects for select to authenticated
  using (
    bucket_id = 'member-avatars'
    and (storage.foldername(name))[1] = owner_id
    and exists (
      select 1 from public.matches match_row
      join public.match_stage_progress progress on progress.match_id = match_row.id
      where match_row.status = 'active' and progress.unlocked_puzzles = 4
        and public.current_user_can_explore()
        and ((match_row.member_low = (select auth.uid()) and match_row.member_high::text = owner_id)
          or (match_row.member_high = (select auth.uid()) and match_row.member_low::text = owner_id))
        and private.match_avatar_is_shared(match_row.id, owner_id::uuid)
    )
  );

do $$
begin
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime')
    and not exists (select 1 from pg_catalog.pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'match_avatar_share_consents') then
    execute 'alter publication supabase_realtime add table public.match_avatar_share_consents';
  end if;
end;
$$;
