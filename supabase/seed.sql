-- Local-only fixtures. This file runs via `supabase db reset` against the
-- local Supabase database; never run it against a hosted project.
insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) values
  (
    'f1000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated',
    'mira-test-a@example.test', extensions.crypt('MiraLocalTest2026!', extensions.gen_salt('bf')),
    statement_timestamp(), '{"provider":"email","providers":["email"]}',
    '{"nickname":"測試會員 A","gender":"女性","interested_in":"男性","intention":"先從朋友開始"}',
    statement_timestamp(), statement_timestamp()
  ),
  (
    'f1000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated',
    'mira-test-b@example.test', extensions.crypt('MiraLocalTest2026!', extensions.gen_salt('bf')),
    statement_timestamp(), '{"provider":"email","providers":["email"]}',
    '{"nickname":"測試會員 B","gender":"男性","interested_in":"女性","intention":"認真交往"}',
    statement_timestamp(), statement_timestamp()
  )
on conflict (id) do update set
  email = excluded.email,
  encrypted_password = excluded.encrypted_password,
  email_confirmed_at = excluded.email_confirmed_at,
  raw_app_meta_data = excluded.raw_app_meta_data,
  raw_user_meta_data = excluded.raw_user_meta_data,
  updated_at = statement_timestamp();

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, created_at, updated_at
) values
  (
    'f1000000-0000-4000-8000-000000000011',
    'f1000000-0000-4000-8000-000000000001',
    '{"sub":"f1000000-0000-4000-8000-000000000001","email":"mira-test-a@example.test"}',
    'email', 'f1000000-0000-4000-8000-000000000001', statement_timestamp(), statement_timestamp()
  ),
  (
    'f1000000-0000-4000-8000-000000000012',
    'f1000000-0000-4000-8000-000000000002',
    '{"sub":"f1000000-0000-4000-8000-000000000002","email":"mira-test-b@example.test"}',
    'email', 'f1000000-0000-4000-8000-000000000002', statement_timestamp(), statement_timestamp()
  )
on conflict (provider_id, provider) do update set
  identity_data = excluded.identity_data,
  updated_at = statement_timestamp();

insert into public.age_verifications (
  user_id, method, status, result_is_adult, submitted_at, reviewed_at
) values
  ('f1000000-0000-4000-8000-000000000001', 'local_test_fixture', 'verified', true, statement_timestamp(), statement_timestamp()),
  ('f1000000-0000-4000-8000-000000000002', 'local_test_fixture', 'verified', true, statement_timestamp(), statement_timestamp())
on conflict do nothing;

update public.profiles set
  display_name = case id
    when 'f1000000-0000-4000-8000-000000000001' then '測試會員 A'
    else '測試會員 B'
  end,
  bio = case id
    when 'f1000000-0000-4000-8000-000000000001' then '喜歡城市散步、咖啡與週末小旅行。'
    else '喜歡料理、登山與探索巷弄裡的新店。'
  end,
  city = case id when 'f1000000-0000-4000-8000-000000000001' then '台北' else '新北' end,
  interests = case id
    when 'f1000000-0000-4000-8000-000000000001' then array['咖啡','散步','旅行']
    else array['料理','登山','攝影']
  end,
  status = 'active'
where id in (
  'f1000000-0000-4000-8000-000000000001',
  'f1000000-0000-4000-8000-000000000002'
);

update public.member_private_details set
  gender = case user_id when 'f1000000-0000-4000-8000-000000000001' then '女性' else '男性' end,
  interested_in = case user_id when 'f1000000-0000-4000-8000-000000000001' then '男性' else '女性' end,
  intention = case user_id when 'f1000000-0000-4000-8000-000000000001' then '先從朋友開始' else '認真交往' end
where user_id in (
  'f1000000-0000-4000-8000-000000000001',
  'f1000000-0000-4000-8000-000000000002'
);
