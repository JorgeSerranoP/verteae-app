# Verteae — Deployment & Operations

Runbook for humans and ops tasks (Vercel, Supabase, CI, versioning, Push, Auth). **Coding agents should read [AGENTS.md](./AGENTS.md) first** — it holds architecture, conventions, and day-to-day commands.

Production: **https://app.verteae.com**

The app is a **static Angular SPA** on **Vercel**. There is no custom backend server — **Supabase** (Auth + Postgres + RLS) is the only remote backend.

## Architecture

```
GitHub (main + PR branches)
  ├─► GitHub Actions  → format + lint (`.github/workflows/ci.yml`; no build)
  ├─► Vercel          → `npm run build` + deploy (Production + Preview per PR)
  └─► Supabase GitHub → migrations / Edge Functions on merge to main (free plan; no Branching)
```

Browser talks **directly** to Supabase via `@supabase/auth-js` + `@supabase/postgrest-js` (lite client) and the **anon/publishable key**. Security relies on **RLS**, not hiding the anon key.

## CI (GitHub Actions)

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) on push/PR to `main`:

1. **`verify`** — `npm ci` → `format:check` → `lint`
2. **`bump`** (push to `main` only, after `verify` succeeds) — skips commits whose message starts with `chore(release):`; runs `npm version patch`, [`scripts/generate-version.mjs`](./scripts/generate-version.mjs), Prettier on version files, amends if needed, pushes. Pull `main` locally before the next push to sync the bot commit.

**Production build runs only on Vercel** (env vars there). Local gates: `.githooks/pre-commit` (Prettier on staged files), `.githooks/pre-push` to `main` (`format:check` + `lint`).

## Vercel project settings

| Setting           | Value                      |
| ----------------- | -------------------------- |
| Framework         | Angular                    |
| Build Command     | `npm run build`            |
| Output Directory  | `dist/verteae-app/browser` |
| Install Command   | `npm ci`                   |
| Production Branch | `main`                     |

## Security headers & CSP

[`vercel.json`](./vercel.json) defines SPA rewrite (`/(.*)` → `/index.html`), PWA cache headers, and security headers on all routes:

| Header                      | Purpose                                                                |
| --------------------------- | ---------------------------------------------------------------------- |
| `Content-Security-Policy`   | Restricts script/connect/img sources (see allow-list below)            |
| `X-Content-Type-Options`    | `nosniff`                                                              |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`                                      |
| `Permissions-Policy`        | Denies accelerometer, camera, geolocation, microphone, payment, usb, … |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains`                                  |
| `X-Frame-Options`           | `DENY`                                                                 |

**CSP `connect-src` allow-list** (extend before adding new third-party APIs):

- `'self'`
- `https://*.supabase.co`
- `https://fcm.googleapis.com`
- `https://updates.push.services.mozilla.com`
- `https://web.push.apple.com`
- `https://*.posthog.com` and `https://*.i.posthog.com` (PostHog EU ingest + assets)

`script-src` also allows `https://*.posthog.com` and `https://*.i.posthog.com` because the SDK may load extra bundles (web vitals, etc.).

PWA assets use `no-cache` on `index.html`, `ngsw-worker.js`, and `ngsw.json`.

## Environment configuration

| File                                                                                   | Purpose                                                                                                            |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [`src/environments/environment.example.ts`](./src/environments/environment.example.ts) | Template — copy to `environment.ts` for local dev                                                                  |
| `src/environments/environment.ts`                                                      | **Gitignored.** Local: copy from example. Vercel: **generated** by `scripts/generate-environment.mjs` before build |

All services import `environment` from `src/environments/environment.ts`. Imports must stay on that path — the build script writes the file; do **not** use `fileReplacements` to swap in a separate prod file (TypeScript resolves the module before replacement).

**Vercel environment variables:**

| Variable            | Required | Scope                  | Maps to                                                                     |
| ------------------- | -------- | ---------------------- | --------------------------------------------------------------------------- |
| `SUPABASE_URL`      | yes      | Production + Preview   | `environment.supabaseUrl`                                                   |
| `SUPABASE_ANON_KEY` | yes      | Production + Preview   | `environment.supabaseKey` (anon/publishable key — **never** `service_role`) |
| `VAPID_PUBLIC_KEY`  | no       | Production + Preview   | `environment.vapidPublicKey`                                                |
| `SITE_URL`          | no       | Production recommended | `environment.siteUrl`; previews fall back to `https://${VERCEL_URL}`        |
| `POSTHOG_KEY`       | no       | Production + Preview   | `environment.posthogKey` (project token; empty disables analytics)          |
| `POSTHOG_HOST`      | no       | Production + Preview   | `environment.posthogHost`; defaults to `https://eu.i.posthog.com`           |

Local `ng serve` uses gitignored `environment.ts` only — no env vars needed. Local `npm run build` requires the same vars as Vercel.

## Build pipeline

`npm run build` runs, in order:

1. [`scripts/generate-environment.mjs`](./scripts/generate-environment.mjs) → `src/environments/environment.ts`
2. [`scripts/generate-ngsw-config.mjs`](./scripts/generate-ngsw-config.mjs) → `ngsw-config.json` (Supabase dataGroup URL from `SUPABASE_URL`)
3. [`scripts/generate-version.mjs`](./scripts/generate-version.mjs) → [`src/app/shared/constants/version.ts`](./src/app/shared/constants/version.ts) (reads `version` from `package.json`)
4. [`scripts/generate-sitemap.mjs`](./scripts/generate-sitemap.mjs) → `public/sitemap.xml` (uses [`scripts/resolve-site-url.mjs`](./scripts/resolve-site-url.mjs): `SITE_URL` or `VERCEL_URL`; skips if neither set)
5. `ng build` (production config, service worker enabled)

Settings → Acerca de shows `APP_VERSION` from the generated file (not hardcoded in templates).

## App versioning (SemVer)

**Source of truth:** `version` in [`package.json`](./package.json).

**Production patch bump (automatic):** the `bump` job in [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs only after `verify` passes on a push to `main` (not on PRs). Current `verify` gate includes `format:check`, `lint`, and `build`.

The release flow is:

1. `npm version patch --no-git-tag-version`
2. regenerate [`src/app/shared/constants/version.ts`](./src/app/shared/constants/version.ts)
3. run Prettier on versioned files
4. create one commit: `chore(release): bump version to X.Y.Z`
5. create annotated tag `vX.Y.Z` on that commit
6. push commit + tag atomically with `git push --atomic origin HEAD:main vX.Y.Z`

Atomic push guarantees consistency: if `main` advanced on the remote, neither the commit nor the tag is pushed. There is no GitHub Release creation in this flow; versioning is commit + tag only. Skipped for `chore(release):` commits (bot bump and manual minor/major bumps).

**Manual minor or major bump** (user-facing feature sets, breaking changes):

```bash
npm version minor -m "chore(release): bump version to %s"
# or
npm version major -m "chore(release): bump version to %s"
git push origin main
```

SemVer recap: `MAJOR.MINOR.PATCH`. A **minor** bump increments MINOR and **resets PATCH to 0** (e.g. `1.0.11` → `1.1.0`, not `1.1.11`). A **major** bump resets MINOR and PATCH (e.g. `1.1.5` → `2.0.0`).

The next ordinary feature/fix merge to `main` resumes automatic **patch** bumps from that new base (e.g. `1.1.0` → `1.1.1` → `1.1.2`).

**Local dev:** committed stub in `version.ts` (`1.0.0`); run `npm run generate:version` after changing `package.json` locally, or rely on `npm run build` to regenerate.

**Changing the mechanism later:** swap the GitHub workflow (e.g. semantic-release for commit-based patch/minor/major) and keep `generate-version.mjs` + `APP_VERSION` unchanged in the app.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/) in **English** for clarity in git history (UI copy stays Spanish):

| Prefix      | Use for                               | Example                            |
| ----------- | ------------------------------------- | ---------------------------------- |
| `feat:`     | New user-facing capability            | `feat: add push reminder toggle`   |
| `fix:`      | Bug fix                               | `fix: prevent double session save` |
| `refactor:` | Code change, same behaviour           | `refactor: extract calendar utils` |
| `chore:`    | Tooling, deps, CI (not release bumps) | `chore: update tailwind`           |
| `docs:`     | Documentation only                    | `docs: expand deployment section`  |

**Do not** use `chore(release):` except for version bumps (`npm version … -m "chore(release): bump version to %s"`). That prefix tells the version workflow to skip auto patch.

Optional scope: `feat(settings): …`, `fix(routine): …`.

Body: explain _why_ when the subject alone is not enough. Keep the first line ≤ 72 characters.

## Supabase (backend)

**Database migrations** live in [`supabase/migrations/`](./supabase/migrations/). Minimal CLI config: [`supabase/config.toml`](./supabase/config.toml).

**GitHub integration** (Supabase Dashboard → Project Settings → Integrations):

- Working directory: `.`
- **Deploy to production** on `main` — applies new migrations; deploys Edge Functions / Storage buckets declared in `config.toml`
- **Supabase Branching** (preview DB per PR) is **not** used — requires Pro plan
- Auth/API settings in the dashboard are **not** deployed from Git — configure manually

**Tables used by the app:** `profiles`, `sessions`, `suggestions`, `push_subscriptions` (all RLS-protected).

## Push notifications (Web Push)

End-to-end flow:

```
Settings (reminders on) → PushService → push_subscriptions (Supabase)
pg_cron (every minute) → send-push-notifications Edge Function → web-push → device
```

| Piece                | Location                                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Client subscription  | [`src/app/shared/services/push.service.ts`](./src/app/shared/services/push.service.ts)                           |
| Persist subscription | `SupabaseService.savePushSubscription()` → `push_subscriptions`                                                  |
| Edge Function        | [`supabase/functions/send-push-notifications/index.ts`](./supabase/functions/send-push-notifications/index.ts)   |
| Cron job             | `verteae-send-push-notifications` (`* * * * *`) — migration `20260603190826_pg_cron_send_push_notifications.sql` |
| Migrations           | `20260603185808_push_subscriptions.sql`, `20260603190631_push_subscriptions_add_active_days_timezone.sql`        |

**Secrets (Supabase Dashboard → Edge Functions → send-push-notifications → Secrets):**

| Secret                      | Also needed in                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| `VAPID_PUBLIC_KEY`          | Vercel env `VAPID_PUBLIC_KEY` (client subscription)                                          |
| `VAPID_PRIVATE_KEY`         | Edge Function only                                                                           |
| `CRON_SECRET`               | Must match `x-cron-secret` header in the pg_cron job                                         |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Function only. Required. Supabase injects it; do not set it on Vercel or in the client. |
| `SUPABASE_URL`              | Injected into the Edge Function as well (same project URL as the Vercel env)                 |

The function is invoked **only** by pg_cron (`verify_jwt = false` in [`supabase/config.toml`](./supabase/config.toml)); it checks `x-cron-secret` manually. Sends when local `reminder_time` (user timezone) matches the current minute and `active_days[dayIndex]` is true.

Push requires **HTTPS + production build** (service worker). Not available on `ng serve`.

## Auth (external configuration)

Configured in Supabase Dashboard, not in repo:

| Setting             | Location                            | Production values                                                                                        |
| ------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Site URL            | Authentication → URL Configuration  | `https://app.verteae.com`                                                                                |
| Redirect URLs       | same                                | `https://app.verteae.com/**`, `https://app-correccion-postural.vercel.app/**`, `https://*.vercel.app/**` |
| Google OAuth        | Authentication → Providers → Google | Enable + Client ID/Secret from [Google Cloud Console](https://console.cloud.google.com)                  |
| Google redirect URI | Google Cloud → OAuth client (Web)   | `https://<project-ref>.supabase.co/auth/v1/callback`                                                     |
| Email / Magic Link  | Authentication → Providers → Email  | Enable if using `linkWithMagicLink()`                                                                    |

Google OAuth is free (credentials only). `linkWithGoogle()` redirects to `/settings/account` after link (`SupabaseService.linkWithGoogle()`).

## Git workflow

- **`main`** = production (Vercel + Supabase migrations on merge)
- Feature work on **short-lived branches** + **Pull Request** → Vercel **Preview** URL per PR
- Previews use the **same Supabase project** as production (acceptable for solo MVP)
- Frontend rollback: Vercel → previous deployment. **Database migrations are not auto-rollback** — test locally before merging schema changes

## Not yet deployed / future

| Item                          | Status                                                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Supabase local dev            | CLI + Docker — separate from production (Phase 6)                                                                                |
| Supabase Branching            | Pro plan — isolated DB preview per PR                                                                                            |
| Custom domain                 | Active: `app.verteae.com` (apex `verteae.com` reserved for marketing landing)                                                    |
| Older base migrations in repo | `profiles` / `sessions` exist on remote but predate repo-tracked migrations — pull with `supabase db pull` when setting up local |

## Troubleshooting

| Symptom                                         | Likely cause                                                                                                                                                  |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Could not resolve .../environment` on Vercel   | Build script did not run or env vars missing; ensure `npm run build` generates `environment.ts` (not a separate gitignored prod file with `fileReplacements`) |
| `Unsupported provider: provider is not enabled` | Google (or Email) provider disabled in Supabase → Providers                                                                                                   |
| Google `redirect_uri_mismatch`                  | Missing `https://<ref>.supabase.co/auth/v1/callback` in Google Cloud OAuth client                                                                             |
| OAuth works locally but not on Vercel           | Redirect URLs / Site URL not set for production domain in Supabase Auth                                                                                       |
| 404 on deep route refresh                       | Missing SPA rewrite in `vercel.json`                                                                                                                          |
| Stale PWA after deploy                          | `index.html` / service worker cached — check `vercel.json` cache headers                                                                                      |
| Push subscription fails on Vercel               | `VAPID_PUBLIC_KEY` missing or mismatched vs Edge Function secret                                                                                              |
| No push received at reminder time               | Check `push_subscriptions` row, active day, exact minute match; cron/Edge Function logs in Supabase Dashboard                                                 |
| Edge Function 401                               | `CRON_SECRET` mismatch between cron job header and function secret                                                                                            |
| New API blocked by CSP                          | Add origin to `connect-src` in `vercel.json` before deploying                                                                                                 |
