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
- **Tailwind CSS v4** for all styling (imported via `@import 'tailwindcss'` in `src/styles.css`)

## Root Layout

`app.html` wraps the entire app:

- `<router-outlet />` inside `<main class="flex-1 overflow-y-auto" [class.pb-28]="showNav()">`
- `<app-nav-bar />` rendered conditionally (hidden on `/onboarding`)
- Nav visibility is controlled by `showNav()` signal in `app.ts` using `toSignal` from `@angular/core/rxjs-interop`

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

| Selector          | Inputs                         | Use for                       |
| ----------------- | ------------------------------ | ----------------------------- |
| `app-page-header` | `title` (required), `subtitle` | Page top section with title   |
| `app-nav-bar`     | —                              | Bottom tab navigation (fixed) |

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

## Code Conventions

- Prettier: `singleQuote`, `printWidth: 100`, `prettier-plugin-tailwindcss` (auto-sorts classes)
- HTML template files use `.html` extension (separate file), **no component-level `.css` files** — use Tailwind utilities exclusively
- Use `protected readonly` for component properties bound in templates
- Use `input()` / `input.required()` (signal-based inputs) — **not** `@Input()` decorator
- TypeScript `~5.9`, target `ES2022`
- **No custom CSS classes** in component templates — express all styles as Tailwind utility classes
- For interactive states driven by Angular (e.g. `routerLinkActive`), use Tailwind arbitrary variants:
  - Self-state: `[&.class-name]:utility` (e.g. `[&.nav-active]:text-primary`)
  - Child-of-active-ancestor: add `group` to parent + `group-[.class-name]:utility` on child

## Icons

Use inline SVG from [Heroicons](https://heroicons.com/) (package `heroicons` is installed). Stroke icons, `stroke-width="1.5"`, `class="h-6 w-6"`. Do not create an icon component — paste SVG directly in templates.

## Design System

The app uses the **"Align"** design system — calm, minimalist, mobile-first. See [DESIGN.md](./DESIGN.md) for the full token specification.

All tokens are defined in `src/styles.css` inside a Tailwind v4 `@theme {}` block and auto-generate Tailwind utility classes. **Never use raw hex values in templates.**

### Colors — use semantic Tailwind utilities

| Token class       | Role                         |
| ----------------- | ---------------------------- |
| `bg-neutral`      | Page / app background        |
| `bg-surface`      | Slightly tinted surface      |
| `bg-card`         | Card / floating surface      |
| `bg-primary`      | Sage accent (buttons, dots)  |
| `text-primary`    | Sage text                    |
| `text-on-surface` | Default body text (dark)     |
| `text-muted-fg`   | Secondary / placeholder text |
| `text-error`      | Error state only             |
| `border-border`   | Dividers and input borders   |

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
