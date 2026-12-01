# Verteae — Agent Instructions

Posture & mobility wellness app built with Angular 21 (standalone, signals-first). Mobile-first, no NgModules. UI text is in **Spanish (es-ES)**.

## Commands

| Task                | Command                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| Dev server          | `npm start` (http://localhost:4200)                                                                  |
| Build               | `npm run build` (requires `SUPABASE_URL`, `SUPABASE_ANON_KEY`; see [DEPLOYMENT.md](./DEPLOYMENT.md)) |
| Test                | `npm test` (Vitest via `ng test`) — suite not fully green; not in CI (see INFRA-03 in backlog)       |
| Format              | `npm run format` (Prettier)                                                                          |
| Format check        | `npm run format:check`                                                                               |
| Verify (local / CI) | `npm run verify` (`format:check` + `lint`)                                                           |

## Architecture

- **Standalone components only** — never use NgModules
- **Angular Signals** for state (`signal`, `computed`, `effect` from `@angular/core`)
- **Routing** declared in `src/app/app.routes.ts` — all routes use lazy `loadComponent`; provided via `provideRouter` in `src/app/app.config.ts` with `withPreloading(PreloadAllModules)` so lazy chunks prefetch in idle after first paint. Settings routes are colocated in [`src/app/features/settings/settings.routes.ts`](./src/app/features/settings/settings.routes.ts) and spread into `app.routes.ts` with `requiresOnboarding` applied.
- Routes (except `/onboarding`) are protected by a `requiresOnboarding` guard that reads `UserService.onboardingCompleted()` and redirects to `/onboarding` when false. `/onboarding` has a `redirectIfOnboarded` guard that redirects to `/home` if already done.
- Guards are **inline arrow functions** (not classes) defined in `app.routes.ts`, using `inject()` inside the function body — e.g. `const requiresOnboarding = () => { const ok = inject(UserService).onboardingCompleted(); return ok ? true : inject(Router).createUrlTree(['/onboarding']); };`
- **Tailwind CSS v4** for all styling (imported via `@import 'tailwindcss'` in `src/styles.css`)
- Router also uses `withInMemoryScrolling({ scrollPositionRestoration: 'top' })` in `app.config.ts`

## Root Layout

`app.html` wraps the entire app:

- `<router-outlet />` inside `<main id="main-content" class="flex-1 overflow-y-auto" [class.pb-12]="showNav()">`
- `<app-nav-bar />` rendered conditionally (hidden on `/onboarding` and `/routine/session`)
- Nav visibility is controlled by `showNav()` computed signal in `app.ts` — built with `toSignal()` from `@angular/core/rxjs-interop` wrapping a `Router.events` stream; also calls `InstallService.consumePendingNudge(url)` on each navigation
- `<app-toast-host />` is always mounted (including `/onboarding` and `/routine/session`) for global feedback
- `<app-update-sheet />` and `<app-install-sheet />` are always mounted; update sheet driven by `UpdateService`, install sheet by `InstallService`
- `<app-analytics-consent-sheet />` is always mounted; shown until the user accepts or declines PostHog. Driven by `PosthogService` (SDK starts opted out so it can read the shared consent cookie; nothing is captured until that cookie or the local choice is granted).
- `ThemeService` (injected in `App` constructor) syncs CSS classes to `<html>`: `dark` (from `settings.darkMode()`) and `reduce-animations` (from `settings.reduceAnimations()`) via `effect()` calls inside the service; also updates all `<meta name="theme-color">` tags to `THEME_COLOR_LIGHT` / `THEME_COLOR_DARK` (`theme-colors.constants.ts`, matching `--color-neutral`). Both appearance toggles seed from OS preferences (`prefers-color-scheme`, `prefers-reduced-motion`) on first visit; stored values override. **Reduce animations UI:** `animationsReduced` (effective on/off) drives the toggle; when `motionControlledBySystem` (`prefers-reduced-motion`), the toggle shows on + disabled with helper copy. `@media (prefers-reduced-motion: reduce)` in `animations.css` always applies as an accessibility floor.
- `SeoService` (injected in `App` constructor) updates `<title>`, meta tags, canonical link, and JSON-LD on every `NavigationEnd` from `SEO_ROUTE_CONFIG`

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

- The tab page component (`<feature>.ts`) contains **no logic** — only imports and declares its children. **Known exception:** [`routine.ts`](./src/app/features/routine/routine.ts) still holds routine selection and recommended-badge logic (not refactored yet).
- Each child component owns its own signals, computed values, and template
- Shared/reusable components live in `src/app/shared/components/`
- Feature-specific child components live in `src/app/features/<feature>/components/`
- Name child components with the feature prefix: e.g. `HomeGreeting`, `HomeRoutineCard`, `HomeWeekInsight`
- Selector convention: `app-<feature>-<section>`, e.g. `app-home-greeting`

### Deep routes within a feature

Some features expose lazy sub-routes as **sibling folders** at the feature root (not inside `components/`):

| Feature    | Tab route   | Deep routes (folder → class)                                                                                                                                  |
| ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `routine`  | `/routine`  | `session/` → `RoutineSession` (`app-routine-session`)                                                                                                         |
| `settings` | `/settings` | `account-link/`, `contact/`, `feedback/` → `Settings*` classes. Privacy, terms, and FAQ are external links to `verteae.com` (`LEGAL_URLS`), not in-app routes |

Rules for deep routes:

- Class and selector use the **feature prefix** (`SettingsAccountLink`, `app-settings-account-link`) — same as tab sections
- Deep-route folders use a **distinct name** from any `components/` section (e.g. `profile/` for the tab section vs `account-link/` for `/settings/account`)
- Deep-route page components **may contain logic** (forms, navigation, service calls) — unlike the tab shell
- New settings deep routes: add to `settings.routes.ts` (`settingsRoutes` + `SETTINGS_DEEP_PATHS`), entry in `SEO_ROUTE_CONFIG` ([`seo.constants.ts`](./src/app/shared/seo/seo.constants.ts)), and view transitions pick them up via `SETTINGS_DEEP_PATHS`

### Settings feature layout

```
settings/
  settings.ts / settings.html     ← tab shell (no logic)
  settings.routes.ts              ← settingsRoutes + SETTINGS_DEEP_PATHS
  components/                     ← sections embedded in /settings only
    profile/                      ← SettingsProfile (name, email summary)
    routine/, appearance/, analytics/, about/
    help/                         ← hub: FAQ (external, verteae.com) + contact, feedback (in-app)
    legal/                        ← hub: privacy and terms (external, verteae.com)
    account-danger/               ← SettingsAccountDanger (sign out + delete; anonymous delete also clears the cloud when a session exists)
    link-row/                     ← SettingsLinkRow (`routerLink` or external `href`; help/legal hubs)
    subpage-shell/                ← SettingsSubpageShell (back + title for deep pages)
  account-link/                   ← SettingsAccountLink (/settings/account)
  contact/, feedback/
```

Use `app-settings-subpage-shell` (`title`, optional `subtitle`) to wrap deep-page content — it provides the back link to `/settings` and the shared layout. Hub sections (`help`, `legal`) use `app-settings-link-row` (`label`, `routerLink` or `href`, optional `borderTop`) inside a `bg-card` container; in-app leaf content lives in sibling deep-route folders. Privacy, terms, and FAQ link to `LEGAL_URLS` on `verteae.com` (`target="_blank"`). The analytics consent sheet links to `LEGAL_URLS.analytics`.

### Shared components available

| Selector                        | Inputs / Outputs                                                                                                                                                | Use for                                                                         |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `app-page-header`               | `title` (required), `subtitle`                                                                                                                                  | Page top section with title                                                     |
| `app-nav-bar`                   | —                                                                                                                                                               | Bottom tab navigation (fixed)                                                   |
| `app-button`                    | `variant` (`primary` \| `secondary`, default `primary`), `disabled`, `type` (`button` \| `submit`); proyecta contenido; `(click)` nativo                        | Acciones: submit, sheets, onboarding, sesión                                    |
| `app-button-link`               | `variant` (`primary` \| `secondary`, default `primary`), `link` (required); proyecta contenido                                                                  | CTA con estilo de botón que navega con `routerLink`                             |
| `app-toggle`                    | `checked` (required), `disabled`, `labelledBy`; emits `toggled`                                                                                                 | On/off toggle switch                                                            |
| `app-time-picker`               | `time` (required, `"HH:MM"`); emits `timeChange`                                                                                                                | Hour/minute drum selector                                                       |
| `app-stat-card`                 | `label` (required), `value` (required), `previousValue`, `total`, `subtitle`                                                                                    | Metric / statistics display                                                     |
| `app-calendar-day`              | `state` (required), `dateNum` (required), `ariaLabel`                                                                                                           | Día de calendario (semana / mes)                                                |
| `app-toast-host`                | —                                                                                                                                                               | Fixed top stack; driven by `NotificationService`                                |
| `app-action-banner`             | `open`, `titleId`, `subtitleId`; slots `[appActionBannerTitle]`, `[appActionBannerSubtitle]`, `[appActionBannerActions]`                                        | Compact top nudge (install / update available) — see DESIGN.md                  |
| `app-sheet`                     | `open`, `dismissOnBackdrop`, `closeOnEscape`, `titleId`, `subtitleId`; slots `[appSheetTitle]`, `[appSheetSubtitle]`, body, `[appSheetActions]`; emits `closed` | Bottom modal sheet shell — see DESIGN.md                                        |
| `app-update-sheet`              | —                                                                                                                                                               | PWA update prompt (top banner + unrecoverable modal); driven by `UpdateService` |
| `app-install-sheet`             | —                                                                                                                                                               | PWA install nudge (top banner); driven by `InstallService`                      |
| `app-install-instructions`      | — (reads `InstallService.instructionsOpen`)                                                                                                                     | Modal with iOS/Android install steps                                            |
| `app-analytics-consent-sheet`   | — (reads `PosthogService.needsConsent`)                                                                                                                         | Opt-in sheet for PostHog; blocking until accept/decline                         |
| `app-reminder-preferences-card` | `enabled`, `time`, `activeDays` (required); `showPermissionDenied`, `installHint`; emits `enabledChange`, `timeChange`, `dayToggle`, `installHintClick`         | Reminder toggle + time + days; onboarding & settings                            |
| `[appDialog]`                   | `appDialog` (open boolean), `closeOnEscape` (default `true`); emits `appDialogClosed`                                                                           | Focus trap + Escape + restore focus on modal panels                             |

**Forms:** prefer Signal Forms (`@angular/forms/signals`: `form`, `FormField`, `submit`, validators) for new inputs — see `settings/account-link`, `settings/feedback`, `settings/components/profile`.

`NotificationService` (`src/app/shared/services/notification.service.ts`) is the single entry point for transient UI feedback:

| Method                   | Use for                                                                           |
| ------------------------ | --------------------------------------------------------------------------------- |
| `success(message)`       | Confirmed async actions (e.g. name saved, reminders enabled, sign out)            |
| `error(message)`         | Generic failures                                                                  |
| `info(message)`          | Non-blocking context (e.g. push unavailable in dev)                               |
| `supabaseError(failure)` | Maps `SupabaseFailure` / legacy strings via `toUserFacingSupabaseError()` (es-ES) |

`GlobalErrorHandler` (`src/app/shared/error/global-error-handler.ts`, wired in `app.config.ts`) shows `'Algo ha salido mal. Inténtalo de nuevo.'` for uncaught exceptions. Bootstrap errors in `app.config.ts` toast on auth/load failures.

**When to toast vs inline UI**

| Pattern          | Example                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Toast on error   | Supabase mutations, push subscribe/unsubscribe, bootstrap partial load                                                             |
| Toast on success | Short async confirms (name, sign out, reminders on)                                                                                |
| Dedicated screen | Feedback sent, magic link pending, account linked                                                                                  |
| Inline copy      | Session summary sync failure (`syncFailed` on `RoutineSessionSummary`); push permission denied banner in `ReminderPreferencesCard` |

**Supabase errors:** mutations return `{ error: SupabaseFailure \| null }` where `SupabaseFailure = { message, code? }`. Map codes in [`supabase-error.utils.ts`](./src/app/shared/utils/supabase-error.utils.ts); never show raw PostgREST/GoTrue English strings to users.

**Destructive data flows:** linked-account delete calls `resetAllUserData()` first; local `resetAll()` runs only after cloud success. Anonymous users use **Eliminar datos locales** (with a cloud session, `resetAllUserData()` runs first and the device is cleared only after success; if that call fails or there is no network, `NotificationService` shows the error and the device stays intact; without a session it stays local and calls `push.unsubscribe({ notify: false })`). Both delete paths call `PosthogService.resetIdentity()`. Onboarding stays on step _ready_ if `saveProfile` fails; user can retry or **Continuar sin sincronizar**.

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

| Service               | Key signals                                                                                                                                                                 | Key methods                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UserService`         | `name`, `goal`, `onboardingCompleted`                                                                                                                                       | `setName()`, `setGoal()`, `completeOnboarding()`, `hydrate()`                                                                                                                                                                                                                                                                                                                                                                                            |
| `SettingsService`     | `activeDays`, `duration`, `remindersEnabled`, `reminderTime`, `darkMode`, `reduceAnimations`, `animationsReduced`, `motionControlledBySystem`                               | `toggleDay(i)`, `setActiveDays()`, `setDuration()`, `setRemindersEnabled()`, `setReminderTime()`, `setDarkMode()`, `setReduceAnimations()`, `resetAll()`                                                                                                                                                                                                                                                                                                 |
| `ThemeService`        | —                                                                                                                                                                           | `apply(boolean)` — toggles dark mode with view transition                                                                                                                                                                                                                                                                                                                                                                                                |
| `ProgressService`     | `completedDates`, `completedThisWeek`, `completedThisMonth`, `minutesThisWeek`                                                                                              | `markSession(date, durationSeconds)`, `mergeCompletedDates()`, `mergeSessionDurations()`, `resetProgress()`, `isDayComplete(date)`, `getDayState(date)`                                                                                                                                                                                                                                                                                                  |
| `RoutineService`      | `routines`, `routine` (selected; defaults to recommendation), `routinesByFocus`, `recommendedRoutine` (matches `user.goal()` + morning/evening from `reminderTime` ≥ 14:00) | `selectRoutine(id)`                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `RoutineDataService`  | —                                                                                                                                                                           | `getRoutines()` — wraps static `ROUTINES` data (DI seam for future async source)                                                                                                                                                                                                                                                                                                                                                                         |
| `SeoService`          | —                                                                                                                                                                           | Updates DOM from `SEO_ROUTE_CONFIG` on navigation (injected in `App` constructor)                                                                                                                                                                                                                                                                                                                                                                        |
| `InstallService`      | `showNudge`, `platform`, `isInstalled`, `instructionsOpen`, `reminderInstallHint`                                                                                           | `markFirstSessionPending()`, `consumePendingNudge(url)`, `dismissNudge()`, `handleInstallAction()`, `openInstructions()`, `closeInstructions()`                                                                                                                                                                                                                                                                                                          |
| `NotificationService` | `toasts` (readonly)                                                                                                                                                         | `success()`, `error()`, `info()`, `supabaseError()`, `dismiss()`                                                                                                                                                                                                                                                                                                                                                                                         |
| `UpdateService`       | `updateAvailable`, `unrecoverable`                                                                                                                                          | `dismissUpdate()`, `applyUpdate()`, `reloadApp()` — subscribes to `SwUpdate` in constructor                                                                                                                                                                                                                                                                                                                                                              |
| `PushService`         | `permissionState`, `isSupported`                                                                                                                                            | `requestAndSubscribe()`, `unsubscribe()` — toasts on activate/deactivate/sync failure (debounced)                                                                                                                                                                                                                                                                                                                                                        |
| `SupabaseService`     | `isAnonymous`, `userEmail`, `authProvider`                                                                                                                                  | Auth: `ensureAnonymousSession()` (lazy), `signOut()`, `linkWithGoogle()`, `linkWithMagicLink()`, `onAuthStateChange()`. Data: `saveProfile`/`loadProfile`, `saveSession`, `loadCompletedDates`, `loadSessionDurations`, `deleteAllSessions`, `resetProfile`, `resetAllUserData`, `submitSuggestion`, `savePushSubscription`, `updatePushSubscriptionSettings`, `deletePushSubscriptions`. Returns `MutationResult` / `LoadResult` with structured errors |
| `LoggerService`       | —                                                                                                                                                                           | `error()`, `warn()`, `info()` — console in dev; use instead of raw `console.*` in services                                                                                                                                                                                                                                                                                                                                                               |
| `PosthogService`      | `consent`, `needsConsent`, `isEnabled`, `isConfigured`                                                                                                                      | `accept()`, `decline()`, `setEnabled()`, `syncSession()`, `resetIdentity()`, `capture(...)` — inits opted out and adopts the shared consent cookie; `identify(user.id, { auth_provider })` only for a non-anonymous session with consent granted; reset on sign-out, account switch, and data wipe; events are `onboarding_completed`, `session_completed`, `account_linked`, and `reminders_enabled`, with no email or name; EU host from `environment` |

## Code Conventions

- Prettier: `singleQuote`, `printWidth: 100`, `prettier-plugin-tailwindcss` (auto-sorts classes)
- HTML template files use `.html` extension (separate file), **no component-level `.css` files** — use Tailwind utilities exclusively
- Use `protected readonly` for component properties bound in templates
- Use `input()` / `input.required()` (signal-based inputs) and `output()` (signal-based outputs) — **not** `@Input()` / `@Output()` decorators
- **`ChangeDetectionStrategy.OnPush`** on every `@Component` (default for new components). Zoneless (`provideZonelessChangeDetection`) is not enabled yet — finish FE-08 timers first.
- TypeScript `~5.9`, target `ES2022`
- **No custom CSS classes** in component templates — express all styles as Tailwind utility classes
- For interactive states driven by Angular (e.g. `routerLinkActive`), use Tailwind arbitrary variants:
  - Self-state: `[&.class-name]:utility` (e.g. `[&.nav-active]:text-primary`)
  - Child-of-active-ancestor: add `group` to parent + `group-[.class-name]:utility` on child

## View Transitions

Configured in [`src/app/app.config.ts`](./src/app/app.config.ts) via `withViewTransitions`:

- **Tab routes** (`/home`, `/routine`, `/history`, `/settings`): `slide-right` or `slide-left` based on tab index order (`NAV_TABS` / `TAB_PATHS`)
- **Deep routes** (`routine/session`, all paths in `SETTINGS_DEEP_PATHS`): `slide-up` (scale-fade)
- Skips transition when `shouldReduceMotion()` is true
- Nav bar stays static via `view-transition-name: nav-bar` in `animations.css`
- `ThemeService.apply()` uses `document.startViewTransition()` for dark-mode S-curve sweep

## Icons

Prefer inline SVG copied from [Heroicons](https://heroicons.com/) for UI/action icons. Stroke icons use `stroke-width="1.5"`, usually with `class="h-6 w-6"`. Do not create a generic icon component or add the `heroicons` npm package — paste SVG markup into templates.

**Decorative SVGs** (alongside visible text, or inside a control that already has `aria-label` / link text) must include `aria-hidden="true"` on the `<svg>` — see [DESIGN.md](./DESIGN.md) Icons § Accessibility.

For brand/app artwork (logo/avatar/marketing icon), using a static asset from `public/` via `<img src="/...">` is allowed.

## Data Layer

**Local storage** — services auto-sync via `effect()` in their constructor:

| Key                 | Owner             | Shape                                                                                                                                     |
| ------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `verteae.user`      | `UserService`     | `{ name, goal, onboardingCompleted }`                                                                                                     |
| `verteae.settings`  | `SettingsService` | settings object (days, duration, reminders, appearance)                                                                                   |
| `verteae.progress`  | `ProgressService` | `{ dates: string[], durations: Record<'YYYY-MM-DD', seconds> }` (migrates legacy `string[]`)                                              |
| `verteae.install`   | `InstallService`  | `{ nudgeDismissed: boolean }`                                                                                                             |
| `verteae.analytics` | `PosthogService`  | `{ consent: 'granted' \| 'denied' }` (absent = undecided; the shared consent cookie overwrites this when it is already granted or denied) |

**Supabase** (`SupabaseService`) — anonymous auth with optional Google/Magic Link. Client uses `@supabase/auth-js` + `@supabase/postgrest-js` only (no Realtime/Storage) via `createSupabaseLiteClient()` in `shared/utils/create-supabase-lite-client.ts` — saves ~90 kB vs full `@supabase/supabase-js` (PERF-05).

- `saveProfile()` / `loadProfile()` — user profile & goal
- `saveSession({ date, routineId, durationSeconds })` — one row per day (`onConflict: 'user_id,date'`); called from `routine/session` on completion with elapsed wall-clock seconds
- `loadCompletedDates()` — hydrates completed day keys from cloud
- `loadSessionDurations()` — hydrates per-day `durationSeconds` from cloud (`sessions.duration_seconds`)
- `deleteAllSessions()` / `resetProfile()` — used by Settings > Data

**App bootstrap sequence** (in `provideAppInitializer` in `app.config.ts`): `preconnectSupabase()` in `main.ts` opens TLS to Supabase first → `getSession()` only (no anon create on boot) → if a persisted session exists, `loadCompletedDates()` + `loadSessionDurations()` + `loadProfile()` in parallel → `progress.mergeCompletedDates()` + `progress.mergeSessionDurations()` + `user.hydrate()`. First cloud write (profile/session/push/suggestion/account link) calls `ensureAnonymousSession()`. Cloud duration merge never overwrites local values with `0` (only applies `durationSeconds > 0` and keeps the higher value).

**Utilities** (`src/app/shared/utils/`):

- `calendar.utils.ts`: `getMondayOf(date)`, `getDaysInMonth(date)`, `toDateKey(date)` → `'YYYY-MM-DD'`
- `exercise.utils.ts`: `getEstimatedMinutes(exercises)` → sum of reps×4s + durationSeconds, ceiled to minutes
- `preconnect-supabase.ts`: `preconnectSupabase()` — inserts `<link rel="preconnect">` from `environment.supabaseUrl` (called from `main.ts`)
- `create-supabase-lite-client.ts`: `createSupabaseLiteClient()` — Auth + PostgREST client without Realtime/Storage bundle
- `dialog.utils.ts`: `focusFirstElement`, `handleDialogKeydown`, `trapFocusInContainer` — used by sheets/modals
- `media-preference.utils.ts`: `prefersDarkMode()`, `prefersReducedMotion()`, `shouldReduceMotion()` — OS prefs + view-transition gate
- `storage.utils.ts`: `parseStoredJson<T>()` — safe localStorage parse (used by persisted services)
- `supabase-error.utils.ts`: `SupabaseFailure`, `toUserFacingSupabaseError()` — es-ES error mapping

### Constants

| File                                                                                | Purpose                                                                                                      |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [`nav-tabs.constants.ts`](./src/app/shared/constants/nav-tabs.constants.ts)         | `NAV_TABS`, `TAB_PATHS`, `buildTabRoutes()` — edit when adding/reordering bottom tabs                        |
| [`app-routes.constants.ts`](./src/app/shared/constants/app-routes.constants.ts)     | `APP_ROUTES` — absolute URLs for `routerLink` / `navigate` / guards                                          |
| [`legal-urls.constants.ts`](./src/app/shared/constants/legal-urls.constants.ts)     | `LEGAL_URLS` — canonical privacy, terms, FAQ, and analytics anchor on `verteae.com`                          |
| [`storage-keys.constants.ts`](./src/app/shared/constants/storage-keys.constants.ts) | `STORAGE_KEYS` — `verteae.user` / `.settings` / `.progress` / `.install` / `.analytics`                      |
| [`calendar.constants.ts`](./src/app/shared/constants/calendar.constants.ts)         | `WEEKDAY_NAMES`, `WEEKDAY_LABELS` (Monday-first, es-ES)                                                      |
| [`validation.constants.ts`](./src/app/shared/constants/validation.constants.ts)     | `EMAIL_REGEX`, `FEEDBACK_MIN_LENGTH` / `FEEDBACK_MAX_LENGTH`                                                 |
| [`time.constants.ts`](./src/app/shared/constants/time.constants.ts)                 | `TIME_PICKER_MINUTE_STEP`                                                                                    |
| [`seo.constants.ts`](./src/app/shared/seo/seo.constants.ts)                         | `SEO_ROUTE_CONFIG`, `SEO_BRAND`, `SEO_OG_IMAGE_PATH` (+ width/height) — add entry for every new public route |
| [`version.ts`](./src/app/shared/constants/version.ts)                               | `APP_VERSION` — generated at build from `package.json`                                                       |
| [`theme-colors.constants.ts`](./src/app/shared/constants/theme-colors.constants.ts) | `THEME_COLOR_LIGHT` / `THEME_COLOR_DARK` for `<meta name="theme-color">`                                     |

## Design System

The app uses the **"Verteae"** design system (calm, minimalist, mobile-first).

Use these as the single source of truth:

- [DESIGN.md](./DESIGN.md) for full visual/tokens/components specification
- [.github/instructions/design.instructions.md](./.github/instructions/design.instructions.md) for concise coding rules applied to `src/**/*.{html,css,ts}`

Operational rules for agents:

- Tokens are defined in `src/styles.css` (`@theme {}`); use semantic token utilities, never raw hex in templates
- Do not use `dark:` utilities; dark mode comes from token overrides under `.dark`
- Do not use arbitrary color/radius classes (`bg-[#...]`, `text-[#...]`, `rounded-[...]`)
- Prefer `shadow-soft` for floating surfaces and keep spacing rhythm (`px-5` gutter, base unit 4)

## PWA

- Service Worker configured via `@angular/service-worker` + [`ngsw-config.json`](./ngsw-config.json); registers with `registerWhenStable:30000`
- App shell is **prefetch**; fonts/images are **lazy**; Supabase API uses **freshness** strategy (network-first, 1h cache, 10s timeout)
- `ngsw-config.json` is **generated at build time** from `SUPABASE_URL` (see [DEPLOYMENT.md](./DEPLOYMENT.md#build-pipeline)); do not hardcode the Supabase origin in committed config
- `UpdateService` (injected in `App` constructor) subscribes to `SwUpdate.versionUpdates` (`VERSION_READY` → compact sheet; no auto-reload) and `unrecoverable` (modal sheet → `reloadApp()`)
- Service Worker is only active in production builds (`npm run build`)
- [`vercel.json`](./vercel.json) sets PWA cache headers plus CSP and security headers — see [DEPLOYMENT.md](./DEPLOYMENT.md#security-headers--csp) before adding external hosts

## Deployment

Static SPA on **Vercel**; backend = **Supabase**. Production: **https://app.verteae.com**

- **CI** (`npm run verify`): `format:check` + `lint` only — no build, no tests yet
- **Build** runs on Vercel via `npm run build` (requires `SUPABASE_URL`, `SUPABASE_ANON_KEY`)
- **Pipeline:** `generate-environment` → `generate-ngsw-config` → `generate-version` → `generate-sitemap` → `ng build`

Full runbook (env vars, SemVer, Push secrets, Auth dashboard, troubleshooting, CSP): **[DEPLOYMENT.md](./DEPLOYMENT.md)**
