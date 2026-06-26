# Align — Agent Instructions

Posture & mobility wellness app built with Angular 21 (standalone, signals-first). Mobile-first, no NgModules. UI text is in **Spanish (es-ES)**.

## Commands

| Task         | Command                             |
| ------------ | ----------------------------------- |
| Dev server   | `npm start` (http://localhost:4200) |
| Build        | `npm run build`                     |
| Test         | `npm test` (Vitest via `ng test`)   |
| Format       | `npm run format` (Prettier)         |
| Format check | `npm run format:check`              |

## Architecture

- **Standalone components only** — never use NgModules
- **Angular Signals** for state (`signal`, `computed`, `effect` from `@angular/core`)
- **Routing** declared in `src/app/app.routes.ts` — all routes use lazy `loadComponent`; provided via `provideRouter` in `src/app/app.config.ts`. Settings routes are colocated in [`src/app/features/settings/settings.routes.ts`](./src/app/features/settings/settings.routes.ts) and spread into `app.routes.ts` with `requiresOnboarding` applied.
- Routes (except `/onboarding`) are protected by a `requiresOnboarding` guard that reads `UserService.onboardingCompleted()` and redirects to `/onboarding` when false. `/onboarding` has a `redirectIfOnboarded` guard that redirects to `/home` if already done.
- Guards are **inline arrow functions** (not classes) defined in `app.routes.ts`, using `inject()` inside the function body — e.g. `const requiresOnboarding = () => { const ok = inject(UserService).onboardingCompleted(); return ok ? true : inject(Router).createUrlTree(['/onboarding']); };`
- **Tailwind CSS v4** for all styling (imported via `@import 'tailwindcss'` in `src/styles.css`)

## Root Layout

`app.html` wraps the entire app:

- `<router-outlet />` inside `<main class="flex-1 overflow-y-auto" [class.pb-12]="showNav()">`
- `<app-nav-bar />` rendered conditionally (hidden on `/onboarding` and `/routine/session`)
- Nav visibility is controlled by `showNav()` computed signal in `app.ts` — built with `toSignal()` from `@angular/core/rxjs-interop` wrapping a `Router.events` stream
- Two `effect()` calls in `app.ts` sync CSS classes to `<html>`: `dark` (from `settings.darkMode()`) and `reduce-animations` (from `settings.reduceAnimations()`)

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

| Feature   | Tab route   | Deep routes (folder → class)                                                                 |
| --------- | ----------- | -------------------------------------------------------------------------------------------- |
| `routine` | `/routine`  | `session/` → `RoutineSession` (`app-routine-session`)                                        |
| `settings`| `/settings` | `account-link/`, `faq/`, `contact/`, `feedback/`, `privacy/`, `terms/` → `Settings*` classes |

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
    account-danger/
      danger-row/                 ← SettingsDangerRow (colocated with consumer)
    subpage-shell/                ← SettingsSubpageShell (back + title for deep pages)
  account-link/                   ← SettingsAccountLink (/settings/account)
  faq/, contact/, feedback/, privacy/, terms/
```

Use `app-settings-subpage-shell` (`title`, optional `subtitle`) to wrap deep-page content — it provides the back link to `/settings` and the shared layout. Hub sections (`help`, `legal`) stay in `components/`; leaf content lives in sibling deep-route folders.

### Shared components available

| Selector               | Inputs / Outputs                                                             | Use for                       |
| ---------------------- | ---------------------------------------------------------------------------- | ----------------------------- |
| `app-page-header`      | `title` (required), `subtitle`                                               | Page top section with title   |
| `app-nav-bar`          | —                                                                            | Bottom tab navigation (fixed) |
| `app-button`           | `label` (required), `disabled`; host `class="block w-full"`                  | Primary full-width CTA        |
| `app-button-secondary` | `label` (required), `disabled`; emits `clicked`                              | Secondary / ghost action      |
| `app-toggle`           | `checked` (required), `disabled`; emits `toggled`                            | On/off toggle switch          |
| `app-time-picker`      | `time` (required, `"HH:MM"`); emits `timeChange`                             | Hour/minute drum selector     |
| `app-stat-card`        | `label` (required), `value` (required), `previousValue`, `total`, `subtitle` | Metric / statistics display   |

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

| Service           | Key signals                                                                                                | Key methods                                                                                                                                              |
| ----------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UserService`     | `name`, `goal`, `onboardingCompleted`                                                                      | `setName()`, `setGoal()`, `completeOnboarding()`                                                                                                         |
| `SettingsService` | `activeDays`, `duration`, `difficulty`, `remindersEnabled`, `reminderTime`, `darkMode`, `reduceAnimations` | `toggleDay(i)`, `setDuration()`, `setDifficulty()`, `setRemindersEnabled()`, `setReminderTime()`, `setDarkMode()`, `setReduceAnimations()`, `resetAll()` |
| `ThemeService`    | —                                                                                                          | `apply(boolean)` — toggles dark mode with view transition                                                                                                |
| `ProgressService` | `completedDates`, `completedThisWeek`, `completedThisMonth`, `minutesThisWeek`                             | `markSession(date, durationSeconds)`, `mergeCompletedDates()`, `mergeSessionDurations()`, `resetProgress()`, `isDayComplete(date)`, `getDayState(date)`  |
| `RoutineService`  | `routines`, `routine` (selected), `recommendedRoutine` (auto: morning/evening based on reminderTime)       | `selectRoutine(id)`                                                                                                                                      |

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

Prefer inline SVG from [Heroicons](https://heroicons.com/) (package `heroicons` is installed) for UI/action icons. Stroke icons use `stroke-width="1.5"`, usually with `class="h-6 w-6"`. Do not create a generic icon component.

For brand/app artwork (logo/avatar/marketing icon), using a static asset from `public/` via `<img src="/...">` is allowed.

## Data Layer

**Local storage** — services auto-sync via `effect()` in their constructor:

| Key              | Owner             | Shape                                                                                        |
| ---------------- | ----------------- | -------------------------------------------------------------------------------------------- |
| `align.user`     | `UserService`     | `{ name, goal, onboardingCompleted }`                                                        |
| `align.settings` | `SettingsService` | settings object (days, duration, difficulty, reminders, appearance)                          |
| `align.progress` | `ProgressService` | `{ dates: string[], durations: Record<'YYYY-MM-DD', seconds> }` (migrates legacy `string[]`) |

**Supabase** (`SupabaseService`) — anonymous auth with optional Google/Magic Link:

- `saveProfile()` / `loadProfile()` — user profile & goal
- `saveSession({ date, routineId, durationSeconds })` — one row per day (`onConflict: 'user_id,date'`); called from `routine/session` on completion with elapsed wall-clock seconds
- `loadCompletedDates()` — hydrates completed day keys from cloud
- `loadSessionDurations()` — hydrates per-day `durationSeconds` from cloud (`sessions.duration_seconds`)
- `deleteAllSessions()` / `resetProfile()` — used by Settings > Data

**App bootstrap sequence** (in `provideAppInitializer` in `app.config.ts`): `signInAnonymously()` → `loadCompletedDates()` + `loadSessionDurations()` + `loadProfile()` in parallel → `progress.mergeCompletedDates()` + `progress.mergeSessionDurations()` + `user.hydrate()`. Anonymous session is reused if it already exists. Cloud duration merge never overwrites local values with `0` (only applies `durationSeconds > 0` and keeps the higher value).

**Utilities** (`src/app/shared/utils/`):

- `calendar.utils.ts`: `getMondayOf(date)`, `getDaysInMonth(date)`, `toDateKey(date)` → `'YYYY-MM-DD'`
- `exercise.utils.ts`: `getEstimatedMinutes(exercises)` → sum of reps×4s + durationSeconds, ceiled to minutes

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
- `App` constructor subscribes to `SwUpdate.versionUpdates` and prompts on `VERSION_READY`
- Service Worker is only active in production builds (`npm run build`)
