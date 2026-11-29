-- This value is used only by the local seed fixtures. The web app never
-- accepts it from a user, and the former self-attestation RPC is retired.
alter type public.age_verification_method add value if not exists 'local_test_fixture';

drop function if exists public.test_activate_adult_member(uuid);

-- Invalidate any self-attestation rows created by the retired development flow.
update public.age_verifications
set status = 'expired', result_is_adult = null
where method = 'self_attested_test' and status = 'verified';

update public.profiles as profile
set status = 'draft'
where profile.status = 'active'
  and exists (
    select 1 from public.age_verifications as fixture
    where fixture.user_id = profile.id and fixture.method = 'self_attested_test'
  )
  and not private.is_verified_adult(profile.id);
