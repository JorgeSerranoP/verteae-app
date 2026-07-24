---
applyTo: 'src/**/*.{html,css,ts}'
description: 'Verteae design system rules — use when building UI components, styling, or creating Angular templates for this app'
---

# Verteae Design System — Coding Rules

Reference: [DESIGN.md](../../DESIGN.md) for the full token specification.

## Do

- Use `Outfit` font for all headings and display text; `Figtree` for body and labels
- Follow the component specs in DESIGN.md: buttons (`button-primary`, `button-secondary`, `button-ghost`), `card`, `input`, `exercise-tile`, `bottom-nav`
- Keep generous whitespace — spacing base is 16px, gutter/margin 20px
- Use rounded corners consistently with token classes: `rounded-sm` (8px), `rounded-md` (14px), `rounded-lg` (20px), `rounded-xl` (28px), `rounded-full` (buttons, progress dots) — **no arbitrary `rounded-[...]` values**
- Use `text-error` / `bg-error` token classes for error states (never raw hex)
- Inline Heroicons SVGs that are decorative (next to visible text, or inside a control with `aria-label`) must include `aria-hidden="true"` on the `<svg>` — see DESIGN.md Icons § Accessibility
- Overlays: use `app-action-banner` for top non-blocking nudges; use `app-sheet` for bottom modals with backdrop — never combine both into one mode switch; see DESIGN.md § Action banner vs bottom sheet

## Do Not

- Do not use colors outside the DESIGN.md palette
- Do not use `NgModule` — all components must be standalone
- Do not introduce custom CSS variables that duplicate Tailwind utilities
- Do not add heavy animations — interactions should feel lightweight and calm
