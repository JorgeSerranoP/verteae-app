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
- **Routing** declared in `src/app/app.routes.ts` — all routes use lazy `loadComponent`; provided via `provideRouter` in `src/app/app.config.ts`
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
    <feature>.ts       ← page shell: imports & declares child components only
    <feature>.html     ← layout wrapper + child component selectors
    components/
      <section>/
        <section>.ts
        <section>.html
```

- The page component (`<feature>.ts`) contains **no logic** — only imports and declares its children
- Each child component owns its own signals, computed values, and template
- Shared/reusable components live in `src/app/shared/components/`
- Feature-specific child components live in `src/app/features/<feature>/components/`
- Name child components with the feature prefix: e.g. `HomeGreeting`, `HomeRoutineCard`
- Selector convention: `app-<feature>-<section>`, e.g. `app-home-greeting`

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
| `ProgressService` | `completedDates`, `completedThisWeek`, `completedThisMonth`                                                | `markToday()`, `resetProgress()`, `isDayComplete(date)`, `getDayState(date)`                                                                             |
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
- **Deep routes** (`routine/session`, `settings/account`): `slide-up` (scale-fade)
- Nav bar stays static via `view-transition-name: nav-bar` in `animations.css`
- `ThemeService.apply()` uses `document.startViewTransition()` for dark-mode S-curve sweep

## Icons

Use inline SVG from [Heroicons](https://heroicons.com/) (package `heroicons` is installed). Stroke icons, `stroke-width="1.5"`, `class="h-6 w-6"`. Do not create an icon component — paste SVG directly in templates.

## Data Layer

**Local storage** — services auto-sync via `effect()` in their constructor:

| Key              | Owner             |
| ---------------- | ----------------- |
| `align.user`     | `UserService`     |
| `align.settings` | `SettingsService` |
| `align.progress` | `ProgressService` |

**Supabase** (`SupabaseService`) — anonymous auth with optional Google/Magic Link:

- `saveProfile()` / `loadProfile()` — user profile & goal
- `saveSession({ date, routineId, durationSeconds })` — one row per day (`onConflict: 'user_id,date'`)
- `loadCompletedDates()` — hydrates `ProgressService` from cloud
- `deleteAllSessions()` / `resetProfile()` — used by Settings > Data

**App bootstrap sequence** (in `App` constructor): `signInAnonymously()` → `loadCompletedDates()` + `loadProfile()` in parallel → `progress.mergeCompletedDates()` + `user.hydrate()`. Anonymous session is reused if it already exists.

**Utilities** (`src/app/shared/utils/`):

- `calendar.utils.ts`: `getMondayOf(date)`, `getDaysInMonth(date)`, `toDateKey(date)` → `'YYYY-MM-DD'`
- `exercise.utils.ts`: `getEstimatedMinutes(exercises)` → sum of reps×4s + durationSeconds, ceiled to minutes

## Design System

The app uses the **"Align"** design system — calm, minimalist, mobile-first. See [DESIGN.md](./DESIGN.md) for the full token specification.

All tokens are defined in `src/styles.css` inside a Tailwind v4 `@theme {}` block and auto-generate Tailwind utility classes. **Never use raw hex values in templates.**

### Dark mode

- Dark mode is activated by the `dark` CSS class on `<html>` (toggled by `ThemeService.apply()`)
- All design tokens are overridden under `.dark { ... }` in `styles.css` — **never use `dark:` Tailwind utilities**; the palette adapts automatically
- `ThemeService.apply()` uses `document.startViewTransition()` for an animated S-curve sweep, skipped when `reduceAnimations` is on
- `reduce-animations` class on `<html>` collapses all transitions/animations to `1ms`

### Colors — use semantic Tailwind utilities

| Token class        | Role                           |
| ------------------ | ------------------------------ |
| `bg-neutral`       | Page / app background          |
| `bg-surface`       | Slightly tinted surface        |
| `bg-surface-soft`  | Subtle in-between surface      |
| `bg-card`          | Card / floating surface        |
| `bg-muted`         | Muted / disabled area          |
| `bg-primary`       | Sage accent (buttons, dots)    |
| `bg-primary-hover` | Hover state for primary        |
| `bg-muted-hover`   | Hover state for muted elements |
| `text-primary`     | Sage text                      |
| `text-on-surface`  | Default body text (dark)       |
| `text-muted-fg`    | Secondary / placeholder text   |
| `text-error`       | Error state only               |
| `text-error-hover` | Error hover state              |
| `border-border`    | Dividers and input borders     |

### Typography — font families

- `font-display` → Outfit (headings, display text)
- `font-body` → Figtree (body copy, labels, UI text)

### Text sizes — use semantic scale, not arbitrary values

`text-display`, `text-headline-lg`, `text-headline-md`, `text-title`, `text-body-lg`, `text-body-md`, `text-body-sm`, `text-label`, `text-label-caps`

### Letter spacing

- `tracking-caps` → `0.14em` (uppercase labels)
- `tracking-label` → `0.01em` (general labels)
- `tracking-display` → `-0.02em` (large display/headline text)

### Border radius — use token classes, not arbitrary px values

`rounded-sm` (8px), `rounded-md` (14px), `rounded-lg` (20px), `rounded-xl` (28px), `rounded-2xl` (36px), `rounded-full`

### Shadows

- `shadow-soft` → floating elements (bottom nav, modals, cards)

### Rules

- **No raw hex** in templates — always use a token class from the table above
- **No arbitrary Tailwind** for colors (`bg-[#...]`, `text-[#...]`) — define a new `@theme` variable instead
- **No arbitrary Tailwind** for border radius (`rounded-[14px]`) — use token class (`rounded-md`) instead
- Floating/overlaid elements use `shadow-soft`; avoid `shadow-*` from the Tailwind default scale
- Spacing: gutter/margin = `px-5` (20px), base unit = 4 (16px)

When generating UI, consult [DESIGN.md](./DESIGN.md) and apply the component specs (buttons, cards, inputs, bottom-nav, exercise-tiles) exactly.

## PWA

- Service Worker configured via `@angular/service-worker` + [`ngsw-config.json`](./ngsw-config.json)
- App shell is **prefetch**; fonts/images are **lazy**; Supabase API uses **freshness** strategy (network-first, 1h cache, 10s timeout)
- `App` constructor subscribes to `SwUpdate.versionUpdates` and prompts on `VERSION_READY`
- Service Worker is only active in production builds (`npm run build`)
