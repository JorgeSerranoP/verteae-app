# Align — Agent Instructions

Posture & mobility wellness app built with Angular 21 (standalone, signals-first). Mobile-first, no NgModules. UI text is in **Spanish (es-ES)**.

## Commands

| Task                | Command                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Dev server          | `npm start` (http://localhost:4200)                                                           |
| Build               | `npm run build` (requires `SUPABASE_URL`, `SUPABASE_ANON_KEY`; see [Deployment](#deployment)) |
| Test                | `npm test` (Vitest via `ng test`)                                                             |
| Format              | `npm run format` (Prettier)                                                                   |
| Format check        | `npm run format:check`                                                                        |
| Verify (local / CI) | `npm run verify` (`format:check` + `lint`)                                                    |

## Architecture

- **Standalone components only** — never use NgModules
- **Angular Signals** for state (`signal`, `computed`, `effect` from `@angular/core`)
- **Routing** declared in `src/app/app.routes.ts` — all routes use lazy `loadComponent`; provided via `provideRouter` in `src/app/app.config.ts` with `withPreloading(PreloadAllModules)` so lazy chunks prefetch in idle after first paint. Settings routes are colocated in [`src/app/features/settings/settings.routes.ts`](./src/app/features/settings/settings.routes.ts) and spread into `app.routes.ts` with `requiresOnboarding` applied.
- Routes (except `/onboarding`) are protected by a `requiresOnboarding` guard that reads `UserService.onboardingCompleted()` and redirects to `/onboarding` when false. `/onboarding` has a `redirectIfOnboarded` guard that redirects to `/home` if already done.
- Guards are **inline arrow functions** (not classes) defined in `app.routes.ts`, using `inject()` inside the function body — e.g. `const requiresOnboarding = () => { const ok = inject(UserService).onboardingCompleted(); return ok ? true : inject(Router).createUrlTree(['/onboarding']); };`
- **Tailwind CSS v4** for all styling (imported via `@import 'tailwindcss'` in `src/styles.css`)

## Root Layout

`app.html` wraps the entire app:

- `<router-outlet />` inside `<main class="flex-1 overflow-y-auto" [class.pb-12]="showNav()">`
- `<app-nav-bar />` rendered conditionally (hidden on `/onboarding` and `/routine/session`)
- Nav visibility is controlled by `showNav()` computed signal in `app.ts` — built with `toSignal()` from `@angular/core/rxjs-interop` wrapping a `Router.events` stream
- `<app-toast-host />` is always mounted (including `/onboarding` and `/routine/session`) for global feedback
- `<app-update-sheet />` is always mounted; `UpdateService` shows a compact bottom sheet on `SwUpdate` `VERSION_READY` (Actualizar / Ahora no) or a modal sheet on `unrecoverable` (Recargar)
- `ThemeService` (injected in `App` constructor) syncs CSS classes to `<html>`: `dark` (from `settings.darkMode()`) and `reduce-animations` (from `settings.reduceAnimations()`) via `effect()` calls inside the service; also updates all `<meta name="theme-color">` tags to `THEME_COLOR_LIGHT` / `THEME_COLOR_DARK` (`theme-colors.constants.ts`, matching `--color-neutral`). Both appearance toggles seed from OS preferences (`prefers-color-scheme`, `prefers-reduced-motion`) on first visit; stored values override. **Reduce animations UI:** `animationsReduced` (effective on/off) drives the toggle; when `motionControlledBySystem` (`prefers-reduced-motion`), the toggle shows on + disabled with helper copy. `@media (prefers-reduced-motion: reduce)` in `animations.css` always applies as an accessibility floor.

## Component Structure

Each feature page is decomposed into focused child components, colocated under a `components/` subfolder:

```
features/
  <feature>/
    <feature>.ts       ← tab page shell: imports & declares child components only
    <feature>.html     ← layout wrapper + child component selectors
    components/
      <section>/
        <section>.ts
        <section>.html
    <deep-route>/      ← optional; sibling folder for lazy sub-routes (see below)
      <deep-route>.ts
      <deep-route>.html
```

- The tab page component (`<feature>.ts`) contains **no logic** — only imports and declares its children
- Each child component owns its own signals, computed values, and template
- Shared/reusable components live in `src/app/shared/components/`
- Feature-specific child components live in `src/app/features/<feature>/components/`
- Name child components with the feature prefix: e.g. `HomeGreeting`, `HomeRoutineCard`, `HomeWeekInsight`
- Selector convention: `app-<feature>-<section>`, e.g. `app-home-greeting`

### Deep routes within a feature

Some features expose lazy sub-routes as **sibling folders** at the feature root (not inside `components/`):

| Feature    | Tab route   | Deep routes (folder → class)                                                                 |
| ---------- | ----------- | -------------------------------------------------------------------------------------------- |
| `routine`  | `/routine`  | `session/` → `RoutineSession` (`app-routine-session`)                                        |
| `settings` | `/settings` | `account-link/`, `faq/`, `contact/`, `feedback/`, `privacy/`, `terms/` → `Settings*` classes |

Rules for deep routes:

- Class and selector use the **feature prefix** (`SettingsAccountLink`, `app-settings-account-link`) — same as tab sections
- Deep-route folders use a **distinct name** from any `components/` section (e.g. `profile/` for the tab section vs `account-link/` for `/settings/account`)
- Deep-route page components **may contain logic** (forms, navigation, service calls) — unlike the tab shell
- New settings deep routes: add to `settings.routes.ts` (`settingsRoutes` + `SETTINGS_DEEP_PATHS`), SEO in `seo.constants.ts`, and view transitions pick them up via `SETTINGS_DEEP_PATHS`

### Settings feature layout

```
settings/
  settings.ts / settings.html     ← tab shell (no logic)
  settings.routes.ts              ← settingsRoutes + SETTINGS_DEEP_PATHS
  components/                     ← sections embedded in /settings only
    profile/                      ← SettingsProfile (name, email summary)
    routine/, appearance/, about/
    help/                         ← hub: links to faq, contact, feedback
    legal/                        ← hub: links to privacy, terms
    account-danger/                 ← SettingsAccountDanger (sign out + delete; local-only delete when anonymous)
    link-row/                       ← SettingsLinkRow (chevron navigation row for help/legal hubs)
    subpage-shell/                ← SettingsSubpageShell (back + title for deep pages)
  account-link/                   ← SettingsAccountLink (/settings/account)
  faq/, contact/, feedback/, privacy/, terms/
```

Use `app-settings-subpage-shell` (`title`, optional `subtitle`) to wrap deep-page content — it provides the back link to `/settings` and the shared layout. Hub sections (`help`, `legal`) use `app-settings-link-row` (`label`, `routerLink`, optional `borderTop`) inside a `bg-card` container; leaf content lives in sibling deep-route folders.

### Shared components available

| Selector           | Inputs / Outputs                                                                                                                         | Use for                                             |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `app-page-header`  | `title` (required), `subtitle`                                                                                                           | Page top section with title                         |
| `app-nav-bar`      | —                                                                                                                                        | Bottom tab navigation (fixed)                       |
| `app-button`       | `variant` (`primary` \| `secondary`, default `primary`), `disabled`, `type` (`button` \| `submit`); proyecta contenido; `(click)` nativo | Acciones: submit, sheets, onboarding, sesión        |
| `app-button-link`  | `variant` (`primary` \| `secondary`, default `primary`), `link` (required); proyecta contenido                                           | CTA con estilo de botón que navega con `routerLink` |
| `app-toggle`       | `checked` (required), `disabled`; emits `toggled`                                                                                        | On/off toggle switch                                |
| `app-time-picker`  | `time` (required, `"HH:MM"`); emits `timeChange`                                                                                         | Hour/minute drum selector                           |
| `app-stat-card`    | `label` (required), `value` (required), `previousValue`, `total`, `subtitle`                                                             | Metric / statistics display                         |
| `app-toast-host`   | —                                                                                                                                        | Fixed top stack; driven by `NotificationService`    |
| `app-update-sheet` | `showNav` (optional)                                                                                                                     | PWA update prompt; driven by `UpdateService`        |

## User feedback (toasts)

`NotificationService` (`src/app/shared/services/notification.service.ts`) is the single entry point for transient UI feedback:

| Method                   | Use for                                                                           |
| ------------------------ | --------------------------------------------------------------------------------- |
| `success(message)`       | Confirmed async actions (e.g. name saved, reminders enabled, sign out)            |
| `error(message)`         | Generic failures                                                                  |
| `info(message)`          | Non-blocking context (e.g. push unavailable in dev)                               |
| `supabaseError(failure)` | Maps `SupabaseFailure` / legacy strings via `toUserFacingSupabaseError()` (es-ES) |

`GlobalErrorHandler` shows a generic error toast for uncaught exceptions. Bootstrap errors in `app.config.ts` toast on auth/load failures.

**When to toast vs inline UI**

| Pattern          | Example                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Toast on error   | Supabase mutations, push subscribe/unsubscribe, bootstrap partial load                                                             |
| Toast on success | Short async confirms (name, sign out, reminders on)                                                                                |
| Dedicated screen | Feedback sent, magic link pending, account linked                                                                                  |
| Inline copy      | Session summary sync failure (`syncFailed` on `RoutineSessionSummary`); push permission denied banner in `ReminderPreferencesCard` |

**Supabase errors:** mutations return `{ error: SupabaseFailure \| null }` where `SupabaseFailure = { message, code? }`. Map codes in [`supabase-error.utils.ts`](./src/app/shared/utils/supabase-error.utils.ts); never show raw PostgREST/GoTrue English strings to users.

**Destructive data flows:** linked-account delete calls `resetAllUserData()` first; local `resetAll()` runs only after cloud success. Anonymous users use **Eliminar datos locales** (local only). Onboarding stays on step _ready_ if `saveProfile` fails; user can retry or **Continuar sin sincronizar**.

## Services Pattern

Services use `@Injectable({ providedIn: 'root' })` and expose state as signals:

```ts
@Injectable({ providedIn: 'root' })
export class MyService {
  private readonly _data = signal<T>(initialValue);
  readonly data = this._data.asReadonly();           // expose read-only
  readonly derived = computed(() => ...);             // derived state
  mutate(): void { this._data.update(...); }         // mutations via methods
}
```

Inject services in components with `inject(MyService)` (not constructor injection).

### Available services

| Service               | Key signals                                                                                                                                                 | Key methods                                                                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UserService`         | `name`, `goal`, `onboardingCompleted`                                                                                                                       | `setName()`, `setGoal()`, `completeOnboarding()`                                                                                                         |
| `SettingsService`     | `activeDays`, `duration`, `difficulty`, `remindersEnabled`, `reminderTime`, `darkMode`, `reduceAnimations`, `animationsReduced`, `motionControlledBySystem` | `toggleDay(i)`, `setDuration()`, `setDifficulty()`, `setRemindersEnabled()`, `setReminderTime()`, `setDarkMode()`, `setReduceAnimations()`, `resetAll()` |
| `ThemeService`        | —                                                                                                                                                           | `apply(boolean)` — toggles dark mode with view transition                                                                                                |
| `ProgressService`     | `completedDates`, `completedThisWeek`, `completedThisMonth`, `minutesThisWeek`                                                                              | `markSession(date, durationSeconds)`, `mergeCompletedDates()`, `mergeSessionDurations()`, `resetProgress()`, `isDayComplete(date)`, `getDayState(date)`  |
| `RoutineService`      | `routines`, `routine` (selected), `recommendedRoutine` (auto: morning/evening based on reminderTime)                                                        | `selectRoutine(id)`                                                                                                                                      |
| `NotificationService` | `toasts` (readonly)                                                                                                                                         | `success()`, `error()`, `info()`, `supabaseError()`, `dismiss()`                                                                                         |
| `UpdateService`       | `updateAvailable`, `unrecoverable`                                                                                                                          | `dismissUpdate()`, `applyUpdate()`, `reloadApp()` — subscribes to `SwUpdate` in constructor                                                              |
| `PushService`         | `permissionState`, `isSupported`                                                                                                                            | `requestAndSubscribe()`, `unsubscribe()` — toasts on activate/deactivate/sync failure (debounced)                                                        |
| `SupabaseService`     | `isAnonymous`, `userEmail`, `authProvider`                                                                                                                  | Auth, profile, sessions, suggestions, push subscriptions; returns `MutationResult` / `LoadResult` with structured errors                                 |
| `LoggerService`       | —                                                                                                                                                           | `error()`, `warn()`, `info()` — console in dev; use instead of raw `console.*` in services                                                               |

## Code Conventions

- Prettier: `singleQuote`, `printWidth: 100`, `prettier-plugin-tailwindcss` (auto-sorts classes)
- HTML template files use `.html` extension (separate file), **no component-level `.css` files** — use Tailwind utilities exclusively
- Use `protected readonly` for component properties bound in templates
- Use `input()` / `input.required()` (signal-based inputs) and `output()` (signal-based outputs) — **not** `@Input()` / `@Output()` decorators
- TypeScript `~5.9`, target `ES2022`
- **No custom CSS classes** in component templates — express all styles as Tailwind utility classes
- For interactive states driven by Angular (e.g. `routerLinkActive`), use Tailwind arbitrary variants:
  - Self-state: `[&.class-name]:utility` (e.g. `[&.nav-active]:text-primary`)
  - Child-of-active-ancestor: add `group` to parent + `group-[.class-name]:utility` on child

## View Transitions

Configured in [`src/app/app.config.ts`](./src/app/app.config.ts) via `withViewTransitions`:

- **Tab routes** (`/home`, `/routine`, `/history`, `/settings`): `slide-right` or `slide-left` based on tab index order
- **Deep routes** (`routine/session`, all paths in `SETTINGS_DEEP_PATHS`: `settings/account`, `settings/feedback`, `settings/contact`, `settings/faq`, `settings/privacy`, `settings/terms`): `slide-up` (scale-fade)
- Nav bar stays static via `view-transition-name: nav-bar` in `animations.css`
- `ThemeService.apply()` uses `document.startViewTransition()` for dark-mode S-curve sweep

## Icons

Prefer inline SVG copied from [Heroicons](https://heroicons.com/) for UI/action icons. Stroke icons use `stroke-width="1.5"`, usually with `class="h-6 w-6"`. Do not create a generic icon component or add the `heroicons` npm package — paste SVG markup into templates.

**Decorative SVGs** (alongside visible text, or inside a control that already has `aria-label` / link text) must include `aria-hidden="true"` on the `<svg>` — see [DESIGN.md](./DESIGN.md) Icons § Accessibility.

For brand/app artwork (logo/avatar/marketing icon), using a static asset from `public/` via `<img src="/...">` is allowed.

## Data Layer

**Local storage** — services auto-sync via `effect()` in their constructor:

| Key              | Owner             | Shape                                                                                        |
| ---------------- | ----------------- | -------------------------------------------------------------------------------------------- |
| `align.user`     | `UserService`     | `{ name, goal, onboardingCompleted }`                                                        |
| `align.settings` | `SettingsService` | settings object (days, duration, difficulty, reminders, appearance)                          |
| `align.progress` | `ProgressService` | `{ dates: string[], durations: Record<'YYYY-MM-DD', seconds> }` (migrates legacy `string[]`) |

**Supabase** (`SupabaseService`) — anonymous auth with optional Google/Magic Link. Client uses `@supabase/auth-js` + `@supabase/postgrest-js` only (no Realtime/Storage) via `createSupabaseLiteClient()` in `shared/utils/create-supabase-lite-client.ts` — saves ~90 kB vs full `@supabase/supabase-js` (PERF-05).

- `saveProfile()` / `loadProfile()` — user profile & goal
- `saveSession({ date, routineId, durationSeconds })` — one row per day (`onConflict: 'user_id,date'`); called from `routine/session` on completion with elapsed wall-clock seconds
- `loadCompletedDates()` — hydrates completed day keys from cloud
- `loadSessionDurations()` — hydrates per-day `durationSeconds` from cloud (`sessions.duration_seconds`)
- `deleteAllSessions()` / `resetProfile()` — used by Settings > Data

**App bootstrap sequence** (in `provideAppInitializer` in `app.config.ts`): `preconnectSupabase()` in `main.ts` opens TLS to Supabase first → `signInAnonymously()` → `loadCompletedDates()` + `loadSessionDurations()` + `loadProfile()` in parallel → `progress.mergeCompletedDates()` + `progress.mergeSessionDurations()` + `user.hydrate()`. Anonymous session is reused if it already exists. Cloud duration merge never overwrites local values with `0` (only applies `durationSeconds > 0` and keeps the higher value).

**Utilities** (`src/app/shared/utils/`):

- `calendar.utils.ts`: `getMondayOf(date)`, `getDaysInMonth(date)`, `toDateKey(date)` → `'YYYY-MM-DD'`
- `exercise.utils.ts`: `getEstimatedMinutes(exercises)` → sum of reps×4s + durationSeconds, ceiled to minutes
- `preconnect-supabase.ts`: `preconnectSupabase()` — inserts `<link rel="preconnect">` from `environment.supabaseUrl` (called from `main.ts`)
- `create-supabase-lite-client.ts`: `createSupabaseLiteClient()` — Auth + PostgREST client without Realtime/Storage bundle

## Design System

The app uses the **"Align"** design system (calm, minimalist, mobile-first).

Use these as the single source of truth:

- [DESIGN.md](./DESIGN.md) for full visual/tokens/components specification
- [.github/instructions/design.instructions.md](./.github/instructions/design.instructions.md) for concise coding rules applied to `src/**/*.{html,css,ts}`

Operational rules for agents:

- Tokens are defined in `src/styles.css` (`@theme {}`); use semantic token utilities, never raw hex in templates
- Do not use `dark:` utilities; dark mode comes from token overrides under `.dark`
- Do not use arbitrary color/radius classes (`bg-[#...]`, `text-[#...]`, `rounded-[...]`)
- Prefer `shadow-soft` for floating surfaces and keep spacing rhythm (`px-5` gutter, base unit 4)

## PWA

- Service Worker configured via `@angular/service-worker` + [`ngsw-config.json`](./ngsw-config.json)
- App shell is **prefetch**; fonts/images are **lazy**; Supabase API uses **freshness** strategy (network-first, 1h cache, 10s timeout)
- `ngsw-config.json` is **generated at build time** from `SUPABASE_URL` (see [Build pipeline](#build-pipeline)); do not hardcode the Supabase origin in committed config
- `UpdateService` (injected in `App` constructor) subscribes to `SwUpdate.versionUpdates` (`VERSION_READY` → compact sheet; no auto-reload) and `unrecoverable` (modal sheet → `reloadApp()`)
- Service Worker is only active in production builds (`npm run build`)
- [`vercel.json`](./vercel.json) sets `no-cache` headers on `index.html`, `ngsw-worker.js`, and `ngsw.json`

## Deployment

The app is a **static Angular SPA** deployed on **Vercel**. There is no custom backend server — **Supabase** (Auth + Postgres + RLS) is the only remote backend. Production: **https://app-correccion-postural.vercel.app**

### Architecture

```
GitHub (main + PR branches)
  ├─► GitHub Actions  → format + lint (`.github/workflows/ci.yml`; no build)
  ├─► Vercel          → `npm run build` + deploy (Production + Preview per PR)
  └─► Supabase GitHub → migrations / Edge Functions on merge to main (free plan; no Branching)
```

Browser talks **directly** to Supabase via `@supabase/auth-js` + `@supabase/postgrest-js` (lite client) and the **anon/publishable key**. Security relies on **RLS**, not hiding the anon key.

### CI (GitHub Actions)

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) on push/PR to `main`:

1. **`verify`** — `npm ci` → `format:check` → `lint`
2. **`bump`** (push to `main` only, after `verify` succeeds) — skips commits whose message starts with `chore(release):`; runs `npm version patch`, [`scripts/generate-version.mjs`](./scripts/generate-version.mjs), Prettier on version files, amends if needed, pushes. Pull `main` locally before the next push to sync the bot commit.

**Production build runs only on Vercel** (env vars there). Local gates: `.githooks/pre-commit` (Prettier on staged files), `.githooks/pre-push` to `main` (`format:check` + `lint`).

### Vercel project settings

| Setting           | Value                                  |
| ----------------- | -------------------------------------- |
| Framework         | Angular                                |
| Build Command     | `npm run build`                        |
| Output Directory  | `dist/app-correccion-postural/browser` |
| Install Command   | `npm ci`                               |
| Production Branch | `main`                                 |

[`vercel.json`](./vercel.json): SPA rewrite (`/(.*)` → `/index.html`) + PWA cache headers.

### Environment configuration

| File                                                                                   | Purpose                                                                                                               |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [`src/environments/environment.example.ts`](./src/environments/environment.example.ts) | Template — copy to `environment.ts` for local dev                                                                     |
| `src/environments/environment.ts`                                                      | **Gitignored.** Local: copy from example. CI/Vercel: **generated** by `scripts/generate-environment.mjs` before build |

All services import `environment` from `src/environments/environment.ts`. Imports must stay on that path — the build script writes the file; do **not** use `fileReplacements` to swap in a separate prod file (TypeScript resolves the module before replacement).

**Vercel environment variables:**

| Variable            | Required | Scope                  | Maps to                                                                     |
| ------------------- | -------- | ---------------------- | --------------------------------------------------------------------------- |
| `SUPABASE_URL`      | yes      | Production + Preview   | `environment.supabaseUrl`                                                   |
| `SUPABASE_ANON_KEY` | yes      | Production + Preview   | `environment.supabaseKey` (anon/publishable key — **never** `service_role`) |
| `VAPID_PUBLIC_KEY`  | no       | Production + Preview   | `environment.vapidPublicKey`                                                |
| `SITE_URL`          | no       | Production recommended | `environment.siteUrl`; previews fall back to `https://${VERCEL_URL}`        |

Local `ng serve` uses gitignored `environment.ts` only — no env vars needed. Local `npm run build` requires the same vars as Vercel.

### Build pipeline

`npm run build` runs, in order:

1. [`scripts/generate-environment.mjs`](./scripts/generate-environment.mjs) → `src/environments/environment.ts`
2. [`scripts/generate-ngsw-config.mjs`](./scripts/generate-ngsw-config.mjs) → `ngsw-config.json` (Supabase dataGroup URL from `SUPABASE_URL`)
3. [`scripts/generate-version.mjs`](./scripts/generate-version.mjs) → [`src/app/shared/constants/version.ts`](./src/app/shared/constants/version.ts) (reads `version` from `package.json`)
4. [`scripts/generate-sitemap.mjs`](./scripts/generate-sitemap.mjs) → `public/sitemap.xml` (uses [`scripts/resolve-site-url.mjs`](./scripts/resolve-site-url.mjs): `SITE_URL` or `VERCEL_URL`; skips if neither set)
5. `ng build` (production config, service worker enabled)

Settings → Acerca de shows `APP_VERSION` from the generated file (not hardcoded in templates).

### App versioning (SemVer)

**Source of truth:** `version` in [`package.json`](./package.json).

**Production patch bump (automatic):** the `bump` job in [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs only after `verify` passes on a push to `main` (not on PRs). It bumps PATCH in `package.json`, regenerates `version.ts`, formats, and pushes `chore(release): bump version to X.Y.Z`. Vercel then builds again with the new version. Skipped for `chore(release):` commits (bot bump and manual minor/major bumps).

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

### Commit messages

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

### Supabase (backend)

**Database migrations** live in [`supabase/migrations/`](./supabase/migrations/). Minimal CLI config: [`supabase/config.toml`](./supabase/config.toml).

**GitHub integration** (Supabase Dashboard → Project Settings → Integrations):

- Working directory: `.`
- **Deploy to production** on `main` — applies new migrations; deploys Edge Functions / Storage buckets declared in `config.toml`
- **Supabase Branching** (preview DB per PR) is **not** used — requires Pro plan
- Auth/API settings in the dashboard are **not** deployed from Git — configure manually

**Tables used by the app:** `profiles`, `sessions`, `suggestions`, `push_subscriptions` (all RLS-protected).

### Push notifications (Web Push)

End-to-end flow:

```
Settings (reminders on) → PushService → push_subscriptions (Supabase)
pg_cron (every minute) → send-push-notifications Edge Function → web-push → device
```

| Piece                | Location                                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| Client subscription  | [`src/app/shared/services/push.service.ts`](./src/app/shared/services/push.service.ts)                         |
| Persist subscription | `SupabaseService.savePushSubscription()` → `push_subscriptions`                                                |
| Edge Function        | [`supabase/functions/send-push-notifications/index.ts`](./supabase/functions/send-push-notifications/index.ts) |
| Cron job             | `align-send-push-notifications` (`* * * * *`) — migration `20260603190826_pg_cron_send_push_notifications.sql` |
| Migrations           | `20260603185808_push_subscriptions.sql`, `20260603190631_push_subscriptions_add_active_days_timezone.sql`      |

**Secrets (Supabase Dashboard → Edge Functions → send-push-notifications → Secrets):**

| Secret              | Also needed in                                       |
| ------------------- | ---------------------------------------------------- |
| `VAPID_PUBLIC_KEY`  | Vercel env `VAPID_PUBLIC_KEY` (client subscription)  |
| `VAPID_PRIVATE_KEY` | Edge Function only                                   |
| `CRON_SECRET`       | Must match `x-cron-secret` header in the pg_cron job |

The function is invoked **only** by pg_cron (`verify_jwt = false` in [`supabase/config.toml`](./supabase/config.toml)); it checks `x-cron-secret` manually. Sends when local `reminder_time` (user timezone) matches the current minute and `active_days[dayIndex]` is true.

Push requires **HTTPS + production build** (service worker). Not available on `ng serve`.

### Auth (external configuration)

Configured in Supabase Dashboard, not in repo:

| Setting             | Location                            | Production values                                                                       |
| ------------------- | ----------------------------------- | --------------------------------------------------------------------------------------- |
| Site URL            | Authentication → URL Configuration  | `https://app-correccion-postural.vercel.app`                                            |
| Redirect URLs       | same                                | `https://app-correccion-postural.vercel.app/**`, `https://*.vercel.app/**`              |
| Google OAuth        | Authentication → Providers → Google | Enable + Client ID/Secret from [Google Cloud Console](https://console.cloud.google.com) |
| Google redirect URI | Google Cloud → OAuth client (Web)   | `https://<project-ref>.supabase.co/auth/v1/callback`                                    |
| Email / Magic Link  | Authentication → Providers → Email  | Enable if using `linkWithMagicLink()`                                                   |

Google OAuth is free (credentials only). `linkWithGoogle()` redirects to `/settings/account` after link (`SupabaseService.linkWithGoogle()`).

### Git workflow

- **`main`** = production (Vercel + Supabase migrations on merge)
- Feature work on **short-lived branches** + **Pull Request** → Vercel **Preview** URL per PR
- Previews use the **same Supabase project** as production (acceptable for solo MVP)
- Frontend rollback: Vercel → previous deployment. **Database migrations are not auto-rollback** — test locally before merging schema changes

### Not yet deployed / future

| Item                          | Status                                                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Supabase local dev            | CLI + Docker — separate from production (Phase 6)                                                                                |
| Supabase Branching            | Pro plan — isolated DB preview per PR                                                                                            |
| Custom domain                 | Optional; currently `*.vercel.app`                                                                                               |
| Older base migrations in repo | `profiles` / `sessions` exist on remote but predate repo-tracked migrations — pull with `supabase db pull` when setting up local |

### Deployment troubleshooting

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
