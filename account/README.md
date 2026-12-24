# DEV email account pilot

Sign in at `account/` with an existing username/password or newly verified email/password. Open `account/?mode=signup` to create an account. There is no invitation input. The temporary code-free pilot is restricted on the server to the designated Supabase team email and one preexisting unused test invitation. Other invitations and LIVE sign-in are unchanged. Successful pilot enrollment creates a real shared player record; DEV game results remain practice-only.

The `player-email-pilot` Edge Function checks eligibility and username before signup; after email confirmation it verifies the user with Supabase Auth and invokes the existing transactional player-registration RPC as that user using the server-side test slot. Its deployment-only `pilot-config.ts` is private and intentionally omitted here. Do not place pilot secrets or personal addresses in frontend source. This is not public registration.

The existing `player-email-auth` endpoint handles username login for legacy and email-based players. Email signup, confirmation and recovery use Supabase Auth. Pending profile data temporarily stays in local storage; passwords are never saved in it.

Confirmed settings: signup and Confirm email are enabled; the exact DEV callback URL is in the Supabase redirect allowlist. Default mail delivery is restricted to project team members; use custom SMTP before wider rollout.

Run `node account/test.cjs` for mocked flow tests. Live email delivery and end-to-end verification still require the tester's inbox. After the pilot, build a protected email-first public registration RPC and abuse limits; do not simply make the test slot reusable or remove the server-side guard.
