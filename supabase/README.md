# Supabase Schema

## What this migration establishes

`migrations/20261118010000_create_core_schema.sql` creates the first MIRA
database schema:

- `profiles`: non-auth profile fields, created automatically when an
  `auth.users` row is created. Exact date of birth and identity-document data
  are intentionally not stored.
- `age_verifications`: verification attempts and their status. The server may
  record a trusted provider result or an authorized manual review. Provider
  references and reviewer identity are not readable by client roles. Only one
  pending request per user is allowed; completed attempts remain as history.
- `exploration_sessions`: one pairwise exploration flow with canonical member
  ordering, a stage number, and an overall state.
- `exploration_responses`: each participant's private `interested` or `pass`
  decision; clients can read only their own response.
- `matches`: created transactionally once both participants have expressed
  interest.

The follow-up migration `20261118020000_create_member_privacy_and_avatars.sql`
adds `member_private_details` for gender and dating preferences. It removes the
old `profiles.gender` client grant and copies existing values into the private
table. Email remains in Supabase Auth; exact birth dates are never stored.
Member avatars use the private `member-avatars` Storage bucket, restricted to
the owning user's folder and a 5 MB image limit.

## Age verification and access rules

1. A signed-in adult requests verification by inserting a `pending` row with
   method `provider` or `manual`.
2. A trusted server-side provider callback or moderator workflow records the
   result. Clients cannot update verification results or set a profile to
   `active`.
3. A profile can become `active` only when there is a current verified adult
   result. Expired results stop discovery access even if a background job has
   not yet changed the stored status.
4. The database stores only the adult decision and minimal audit metadata. It
   does not store birth dates, government-ID numbers, document images, or
   selfies. Raw evidence must remain with the verification provider or an
   explicitly designed, encrypted, short-retention review system.

RLS is enabled on all public tables. Client grants are column-limited;
verification writes and profile activation are server-owned. Discovery RPCs
require an active, verified adult profile. Never expose a Supabase `service_role`
key to an app client.

### Local exploration and match fixtures

`supabase/seed.sql` creates two fixed local-only users with the
`local_test_fixture` verification method. The fixture is clearly distinct from
provider or manual verification, and the seed is loaded only by a local
`supabase db reset`. The former self-attestation activation RPC is revoked and
dropped by the latest migration. Regular sign-up and profile editing never
activate a test or real member.

To use the fixtures:

1. Install and start the Supabase CLI locally, then run `pnpm db:local:reset`.
2. Copy the local API URL and anon/publishable key from `pnpm db:local:status`
   into `apps/web/.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
   Ensure the URL is `http://localhost:54321` or another loopback address. Do
   not point test mode at a hosted project.
3. Add `MIRA_TEST_MODE=true` to `apps/web/.env.local`, then run
   `pnpm dev:web`. This switch is server-only, is never `NEXT_PUBLIC_*`, and is
   honored only when `NODE_ENV=development` and Supabase is loopback.
4. Sign in as `mira-test-a@example.test` or `mira-test-b@example.test`; both
   use password `MiraLocalTest2026!`. These fixed accounts exist only in the
   reset local database. Resetting it restores their clean state.

For a reciprocal match, sign in as A and choose **有興趣** on B. Open a second
browser profile or private window, sign in as B, and choose **有興趣** on A.
The existing `start_exploration` and `record_exploration_response` RPCs create
the match with the normal rules. Each account then sees the match and can enter
the room. Complete each of the three stages with both accounts; the room reveals
profile details and avatar according to the existing unlock rules, then enables
message send/receive. Candidate lists exclude yourself, anyone you already
responded to, and existing matches.

This does not add a production bypass: production fails the `NODE_ENV` guard,
and the app also rejects hosted Supabase URLs. Production RLS and the trusted
adult-verification requirement remain in force. Never run the local seed against
a hosted database or deploy `MIRA_TEST_MODE`.

## Three-stage exploration

The initial, agreed flow is:

1. **Explore:** `start_exploration(candidate_id)` creates or returns a session
   between two discoverable adult profiles (`stage = 1`).
2. **Express interest:** `record_exploration_response(session_id, decision)`
   records a participant's `interested` or `pass` response (`stage = 2`).
3. **Mutual match:** when both participants choose `interested`, the same
   transaction advances the session to `stage = 3`, marks it `matched`, and
   creates one `matches` row. A `pass` closes that exploration as `passed`.

The row lock on the session serializes concurrent responses. Clients cannot
write sessions, responses, or matches directly; they use the RPCs. Ranking and
recommendation algorithms and rematch policy are not implemented.

## Match resonance rooms

`20261123010000_create_match_resonance_rooms.sql` adds the room flow after a
match is active:

1. `get_match_room_state(match_id)` creates or reads a room and returns one
   stage-one and one stage-two prompt. Stage-one answers unlock two puzzle
   pieces only after both participants submit; stage-two answers unlock the
   third piece under the same rule.
2. `submit_match_stage_answer(match_id, answer)` stores one locked JSONB answer
   per participant and stage. RLS allows a participant to read their own
   answer immediately; the other answer stays hidden until both rows exist.
3. `submit_micro_date_choices(match_id, choices)` accepts exactly three of the
   seeded low-pressure activities per participant. The final piece and room
   messages unlock only after both submit. The client receives only the shared
   choices, not the other participant's private selection list.
4. `match_room_messages` allows participants to read and insert messages only
   after all four pieces are unlocked. Avatar Storage reads follow the same
   gate. The migration adds `match_room_messages` to the `supabase_realtime`
   publication when that publication exists. `20261129010000_realtime_match_room_progress.sql`
   adds stage answers, date choices, and progress updates to the publication;
   the web client re-reads `get_match_room_state()` after a submit and when a
   room change notification arrives. `get_current_member_profile()`
   keeps private profile columns readable to the owner, while
   `list_exploration_candidates()` and `list_user_matches()` return only the
   fields needed by their pages.

`20261123020000_stabilize_current_member_profile_rpc.sql` backfills missing
`member_private_details` rows for existing profiles and extends
`get_current_member_profile()` to return the signed-in member's profile and
private preferences in one owner-scoped response. The Web member page treats
exploration eligibility as a separate status check, so an eligibility RPC
failure does not prevent basic profile data from loading.

`20261219010000_update_current_member_profile_atomically.sql` adds the
owner-scoped `update_current_member_profile()` RPC. The member page uses this
single transaction to save public profile fields and private dating
preferences together; validation failures roll back both updates. The function
derives the member ID from `auth.uid()` and is executable only by authenticated
users. This migration is covered by the in-memory schema tests; it has not been
applied to a hosted Supabase project as part of this work.

`20261222010000_add_member_safety_controls.sql` adds member blocking,
unmatching, member reports, moderator roles, and moderation audit records. The
following `20261223010000_rate_limit_member_messages.sql` limits each
authenticated member to 30 room messages per rolling minute, serialized per
sender to prevent concurrent sends from bypassing the limit. Chat clients also
show a reminder when a draft contains an external link. These controls do not
make unreviewed reports a trusted age-verification result; moderation and adult
verification remain separate workflows.

`20261222010000_add_member_safety_controls.sql` adds member blocks, reports,
moderator roles, and moderation audit events. Members can create or remove a
block through identity-scoped RPCs; creating a block ends an active match, so
the existing active-match room and avatar policies stop granting access. Report
submission validates the target, category, details, match relationship, open
duplicates, and a per-member hourly limit. Match ending, report handling, and
suspension/reinstatement are server-checked RPCs. Report and audit rows remain
private under RLS. Moderator roles have no client write grant and must be
provisioned through trusted deployment tooling; do not place a service-role key
in the web app. The migration is covered by PGlite schema/RLS tests and has not
been applied to a hosted Supabase project as part of this work.

The current stage-one and stage-two prompt pools contain five questions each.
Profile details revealed by the room are the member's existing interests,
routine, bio, private dating intention, and private avatar. Members can edit
interests and routine in `/members/me`. The current schema does not implement
preference-based candidate filtering. The room uses database-backed messages
and Supabase Realtime subscriptions after the final puzzle is unlocked.

## Web member account setup

The web app uses Supabase Auth email/password with the official
`@supabase/ssr` cookie integration. Copy `apps/web/.env.example` to
`apps/web/.env.local`, then set `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. These values are public project
configuration, not service-role secrets. Never place a secret/service-role key
in a `NEXT_PUBLIC_*` variable.

The local Supabase config requires email confirmation. For hosted projects,
enable email confirmation, set the Auth password minimum to 12 characters, and
add the deployed `/auth/callback` URL to the Auth redirect allow list. Apply all migrations
before testing sign-up and member profile updates. Registration checks the
entered birthday in the browser and does not send or persist it. This check is
not a trusted age verification: profiles remain in `draft` until an authorized
provider or reviewer records an adult verification. The existing database
activation guard and exploration RPCs enforce that requirement. A trusted
verification provider and its callback/review workflow are not configured by
this repository, so production discovery remains unavailable until they are
implemented.

The member profile page reads the signed-in user's email from Auth and only
queries that user's profile/private details. The email is not copied to public
tables. Avatar files stay in a private Storage bucket; RLS limits reads and
writes to the authenticated owner. No service-role key is used by the web app.

## Local workflow

Install the Supabase CLI and Docker, then run:

```sh
supabase start
supabase db reset
pnpm test
supabase stop
```

The migration behavior is tested against an in-memory PostgreSQL engine by
`tests/schema.test.ts`; running the local reset additionally verifies the
Supabase migration environment. The repository includes a local Supabase config.
Before connecting any app, configure environment-specific Supabase URL and
publishable key outside source control, then add a server-side provider callback
and an authorized review workflow. Do not commit provider secrets or
service-role credentials.
