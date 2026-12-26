-- Add member safety controls without changing existing member content.
create table public.member_blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index member_blocks_blocked_idx on public.member_blocks (blocked_id, blocker_id);

create table public.member_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reported_id uuid not null references public.profiles (id) on delete cascade,
  match_id uuid references public.matches (id) on delete set null,
  category text not null check (category in (
    'harassment', 'scam', 'impersonation', 'inappropriate_content', 'underage_concern', 'other'
  )),
  details text not null check (char_length(btrim(details)) between 10 and 2000),
  status text not null default 'open' check (status in ('open', 'in_review', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  check (reporter_id <> reported_id),
  check ((status in ('open', 'in_review') and resolved_at is null)
      or (status in ('resolved', 'dismissed') and resolved_at is not null))
);
create index member_reports_queue_idx on public.member_reports (status, created_at desc);
create index member_reports_reporter_recent_idx on public.member_reports (reporter_id, created_at desc);

-- Membership is provisioned through trusted deployment tooling only.
create table public.moderator_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('moderator', 'admin')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);
create table public.moderation_audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users (id) on delete restrict,
  report_id uuid references public.member_reports (id) on delete set null,
  target_member_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in ('report_status_changed', 'member_suspended', 'member_reinstated')),
  safe_details jsonb not null default '{}'::jsonb check (jsonb_typeof(safe_details) = 'object'),
  created_at timestamptz not null default now()
);
create index moderation_audit_events_created_idx on public.moderation_audit_events (created_at desc);

alter table public.member_blocks enable row level security;
alter table public.member_reports enable row level security;
alter table public.moderator_roles enable row level security;
alter table public.moderation_audit_events enable row level security;
revoke all on public.member_blocks, public.member_reports, public.moderator_roles, public.moderation_audit_events
  from public, anon, authenticated;
grant select on public.member_blocks to authenticated;
grant select on public.member_reports, public.moderator_roles, public.moderation_audit_events to authenticated;
grant all on public.member_blocks, public.member_reports, public.moderator_roles, public.moderation_audit_events to service_role;

create function private.is_moderator(p_user_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.moderator_roles r where r.user_id = p_user_id and r.active);
$$;
revoke all on function private.is_moderator(uuid) from public, anon, authenticated;
create function private.current_user_is_moderator()
returns boolean language sql stable security definer set search_path = ''
as $$
  select private.is_moderator(auth.uid());
$$;
revoke all on function private.current_user_is_moderator() from public, anon;
grant execute on function private.current_user_is_moderator() to authenticated;

create policy member_blocks_read_self on public.member_blocks for select to authenticated
  using (blocker_id = (select auth.uid()));
create policy member_blocks_insert_self on public.member_blocks for insert to authenticated
  with check (blocker_id = (select auth.uid()) and blocked_id <> (select auth.uid()));
create policy member_blocks_delete_self on public.member_blocks for delete to authenticated
  using (blocker_id = (select auth.uid()));
create policy member_reports_read_owner_or_moderator on public.member_reports for select to authenticated
  using (reporter_id = (select auth.uid()) or private.current_user_is_moderator());
create policy moderator_roles_read_self on public.moderator_roles for select to authenticated
  using (user_id = (select auth.uid()));
create policy moderation_audit_read_moderator on public.moderation_audit_events for select to authenticated
  using (private.current_user_is_moderator());

create function private.end_active_matches_when_blocked()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.matches m set status = 'ended', ended_at = statement_timestamp()
  where m.status = 'active'
    and ((m.member_low = new.blocker_id and m.member_high = new.blocked_id)
      or (m.member_low = new.blocked_id and m.member_high = new.blocker_id));
  update public.exploration_sessions s set status = 'passed'
  where s.status = 'active'
    and ((s.member_low = new.blocker_id and s.member_high = new.blocked_id)
      or (s.member_low = new.blocked_id and s.member_high = new.blocker_id));
  return new;
end;
$$;
revoke all on function private.end_active_matches_when_blocked() from public, anon, authenticated;
create trigger member_blocks_end_active_matches after insert on public.member_blocks
  for each row execute function private.end_active_matches_when_blocked();

create function private.guard_exploration_response_block()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.exploration_sessions s
      join public.member_blocks b on
        (b.blocker_id = s.member_low and b.blocked_id = s.member_high)
        or (b.blocker_id = s.member_high and b.blocked_id = s.member_low)
      where s.id = new.session_id) then
    raise exception using errcode = '42501', message = 'Interaction is unavailable';
  end if;
  return new;
end;
$$;
revoke all on function private.guard_exploration_response_block() from public, anon, authenticated;
create trigger exploration_responses_block_guard before insert on public.exploration_responses
  for each row execute function private.guard_exploration_response_block();

create function public.block_member(p_blocked_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception using errcode = '42501', message = 'Authentication required'; end if;
  if p_blocked_id is null or p_blocked_id = auth.uid()
    or not exists (select 1 from public.profiles p where p.id = p_blocked_id) then
    raise exception using errcode = '22023', message = 'A different existing member is required';
  end if;
  insert into public.member_blocks (blocker_id, blocked_id)
  values (auth.uid(), p_blocked_id) on conflict do nothing;
end;
$$;
create function public.unblock_member(p_blocked_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception using errcode = '42501', message = 'Authentication required'; end if;
  delete from public.member_blocks where blocker_id = auth.uid() and blocked_id = p_blocked_id;
end;
$$;
revoke all on function public.block_member(uuid), public.unblock_member(uuid) from public, anon;
grant execute on function public.block_member(uuid), public.unblock_member(uuid) to authenticated;

create or replace function public.can_discover_profile(p_profile_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.current_user_can_explore()
    and p_profile_id <> auth.uid()
    and not exists (select 1 from public.member_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = p_profile_id)
         or (b.blocker_id = p_profile_id and b.blocked_id = auth.uid()))
    and exists (select 1 from public.profiles p where p.id = p_profile_id
      and p.status = 'active' and private.is_verified_adult(p.id));
$$;
revoke all on function public.can_discover_profile(uuid) from public, anon;
grant execute on function public.can_discover_profile(uuid) to authenticated;

create or replace function public.list_exploration_candidates()
returns table (id uuid, display_name text, city text)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.city
  from public.profiles p
  where auth.uid() is not null and public.current_user_can_explore()
    and p.id <> auth.uid() and p.status = 'active'
    and private.is_verified_adult(p.id) and public.can_discover_profile(p.id)
    and not exists (select 1 from public.exploration_sessions s
      join public.exploration_responses r on r.session_id = s.id
      where ((s.member_low = auth.uid() and s.member_high = p.id)
          or (s.member_high = auth.uid() and s.member_low = p.id)) and r.user_id = auth.uid())
    and not exists (select 1 from public.matches m
      where ((m.member_low = auth.uid() and m.member_high = p.id)
          or (m.member_high = auth.uid() and m.member_low = p.id)))
  order by p.created_at desc limit 24;
$$;
revoke all on function public.list_exploration_candidates() from public, anon;
grant execute on function public.list_exploration_candidates() to authenticated;

create function public.end_match(p_match_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception using errcode = '42501', message = 'Authentication required'; end if;
  update public.matches m set status = 'ended', ended_at = statement_timestamp()
  where m.id = p_match_id and m.status = 'active'
    and (m.member_low = auth.uid() or m.member_high = auth.uid());
  if not found then raise exception using errcode = '42501', message = 'Active match not found for this user'; end if;
end;
$$;
revoke all on function public.end_match(uuid) from public, anon;
grant execute on function public.end_match(uuid) to authenticated;

create function public.submit_member_report(p_reported_id uuid, p_category text, p_details text, p_match_id uuid default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare v_report_id uuid;
begin
  if auth.uid() is null then raise exception using errcode = '42501', message = 'Authentication required'; end if;
  perform 1 from public.profiles p where p.id = auth.uid() for update;
  if p_reported_id is null or p_reported_id = auth.uid()
    or p_category not in ('harassment', 'scam', 'impersonation', 'inappropriate_content', 'underage_concern', 'other')
    or char_length(btrim(coalesce(p_details, ''))) not between 10 and 2000 then
    raise exception using errcode = '22023', message = 'A valid member, category, and report detail are required';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_reported_id) then
    raise exception using errcode = '22023', message = 'The reported member was not found';
  end if;
  if p_match_id is not null and not exists (select 1 from public.matches m where m.id = p_match_id
      and (m.member_low = auth.uid() or m.member_high = auth.uid())
      and (m.member_low = p_reported_id or m.member_high = p_reported_id)) then
    raise exception using errcode = '42501', message = 'The match is not associated with this report';
  end if;
  if (select count(*) from public.member_reports r where r.reporter_id = auth.uid()
      and r.created_at > statement_timestamp() - interval '1 hour') >= 5 then
    raise exception using errcode = '54000', message = 'Report rate limit reached';
  end if;
  if exists (select 1 from public.member_reports r where r.reporter_id = auth.uid()
      and r.reported_id = p_reported_id and r.status in ('open', 'in_review')) then
    raise exception using errcode = '23505', message = 'An open report for this member already exists';
  end if;
  insert into public.member_reports (reporter_id, reported_id, match_id, category, details)
  values (auth.uid(), p_reported_id, p_match_id, p_category, btrim(p_details)) returning id into v_report_id;
  return v_report_id;
end;
$$;
revoke all on function public.submit_member_report(uuid, text, text, uuid) from public, anon;
grant execute on function public.submit_member_report(uuid, text, text, uuid) to authenticated;

create function public.list_moderation_reports(p_limit integer default 50)
returns table (id uuid, reporter_id uuid, reported_id uuid, match_id uuid,
  category text, details text, status text, created_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_moderator(auth.uid()) then
    raise exception using errcode = '42501', message = 'Moderator access required';
  end if;
  return query select r.id, r.reporter_id, r.reported_id, r.match_id, r.category, r.details, r.status, r.created_at
    from public.member_reports r order by r.created_at desc limit greatest(1, least(coalesce(p_limit, 50), 100));
end;
$$;
revoke all on function public.list_moderation_reports(integer) from public, anon;
grant execute on function public.list_moderation_reports(integer) to authenticated;

create function public.moderate_member_report(p_report_id uuid, p_status text, p_suspend_reported_member boolean default false)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_report public.member_reports%rowtype;
begin
  if auth.uid() is null or not private.is_moderator(auth.uid()) then
    raise exception using errcode = '42501', message = 'Moderator access required';
  end if;
  if p_status not in ('in_review', 'resolved', 'dismissed') then
    raise exception using errcode = '22023', message = 'Invalid moderation status';
  end if;
  select * into v_report from public.member_reports r where r.id = p_report_id for update;
  if not found then raise exception using errcode = 'P0002', message = 'Report not found'; end if;
  update public.member_reports set status = p_status,
    resolved_at = case when p_status in ('resolved', 'dismissed') then statement_timestamp() else null end
    where id = p_report_id;
  insert into public.moderation_audit_events (actor_id, report_id, target_member_id, action, safe_details)
  values (auth.uid(), p_report_id, v_report.reported_id, 'report_status_changed', jsonb_build_object('status', p_status));
  if p_suspend_reported_member then
    update public.profiles set status = 'suspended'
    where id = v_report.reported_id and status in ('draft', 'active', 'paused');
    if found then
      insert into public.moderation_audit_events (actor_id, report_id, target_member_id, action)
      values (auth.uid(), p_report_id, v_report.reported_id, 'member_suspended');
    end if;
  end if;
end;
$$;
revoke all on function public.moderate_member_report(uuid, text, boolean) from public, anon;
grant execute on function public.moderate_member_report(uuid, text, boolean) to authenticated;

create function public.moderate_member_suspension(p_member_id uuid, p_suspended boolean)
returns text language plpgsql security definer set search_path = ''
as $$
declare v_new_status public.profile_status;
begin
  if auth.uid() is null or not private.is_moderator(auth.uid()) then
    raise exception using errcode = '42501', message = 'Moderator access required';
  end if;
  if p_member_id is null or p_member_id = auth.uid() then
    raise exception using errcode = '22023', message = 'A different member is required';
  end if;
  if p_suspended then
    update public.profiles set status = 'suspended'
    where id = p_member_id and status in ('draft', 'active', 'paused');
    if not found then raise exception using errcode = '55000', message = 'Member cannot be suspended in the current state'; end if;
    v_new_status := 'suspended';
  else
    update public.profiles
    set status = case when private.is_verified_adult(id) then 'active'::public.profile_status else 'paused'::public.profile_status end
    where id = p_member_id and status = 'suspended'
    returning status into v_new_status;
    if not found then raise exception using errcode = '55000', message = 'Member is not suspended'; end if;
  end if;
  insert into public.moderation_audit_events (actor_id, target_member_id, action, safe_details)
  values (auth.uid(), p_member_id,
    case when p_suspended then 'member_suspended' else 'member_reinstated' end,
    jsonb_build_object('newStatus', v_new_status));
  return v_new_status::text;
end;
$$;
revoke all on function public.moderate_member_suspension(uuid, boolean) from public, anon;
grant execute on function public.moderate_member_suspension(uuid, boolean) to authenticated;

