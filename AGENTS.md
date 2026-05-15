# Quiet — Agent Instructions

Posture & mobility wellness app built with Angular 21 (standalone, signals-first). Mobile-first, no NgModules.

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
- **Routing** declared in `src/app/app.routes.ts`, provided via `provideRouter` in `src/app/app.config.ts`
- **Tailwind CSS v4** for all styling (imported via `@import 'tailwindcss'` in `src/styles.css`)

## Code Conventions

- Prettier: `singleQuote`, `printWidth: 100`, `prettier-plugin-tailwindcss` (auto-sorts classes)
- HTML template files use `.html` extension, styles use `.css` (component-level)
- Use `protected readonly` for component properties bound in templates
- TypeScript `~5.9`, target `ES2022`

## Design System

The app uses the **"Quiet"** design system — calm, minimalist, mobile-first. See [DESIGN.md](./DESIGN.md) for the full token set.

Key tokens to use as Tailwind classes:

- **Colors**: sage primary (`#6F8B73`), cream neutral (`#F8F5EE`), card (`#FCFAF3`), surface (`#F2EEE2`)
- **Typography**: `Outfit` (headings/display), `Figtree` (body)
- **Radius**: sm=8px, md=14px, lg=20px, xl=28px
- **Spacing**: gutter/margin = 20px, base unit = 16px

When generating UI, consult [DESIGN.md](./DESIGN.md) and apply the component specs (buttons, cards, inputs, bottom-nav, exercise-tiles) exactly.
