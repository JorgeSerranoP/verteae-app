---
applyTo: 'src/**/*.{html,css,ts}'
description: 'Quiet design system rules — use when building UI components, styling, or creating Angular templates for this app'
---

# Quiet Design System — Coding Rules

Reference: [DESIGN.md](../../DESIGN.md) for the full token specification.

## Do

- Use `Outfit` font for all headings and display text; `Figtree` for body and labels
- Follow the component specs in DESIGN.md: buttons (`button-primary`, `button-secondary`, `button-ghost`), `card`, `input`, `exercise-tile`, `bottom-nav`
- Keep generous whitespace — spacing base is 16px, gutter/margin 20px
- Use rounded corners consistently: `rounded-[8px]` (sm), `rounded-[14px]` (md), `rounded-[20px]` (lg), `rounded-[28px]` (xl), `rounded-full` (buttons, progress dots)
- Error color is `#C75A45` only

## Do Not

- Do not use colors outside the DESIGN.md palette
- Do not use `NgModule` — all components must be standalone
- Do not introduce custom CSS variables that duplicate Tailwind utilities
- Do not add heavy animations — interactions should feel lightweight and calm
