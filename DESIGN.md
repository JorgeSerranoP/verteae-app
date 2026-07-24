---
version: alpha
name: Verteae — Mobility & Posture
description: A calm, minimalist mobile-first design system for a daily mobility, stretching and posture app. Sage & Cream palette, soft modern typography, generous whitespace, low-friction interactions.

colors:
  primary: '#5B775F'
  primary-foreground: '#F8F5EE'
  secondary: '#D4DCCB'
  secondary-foreground: '#3F4A41'
  tertiary: '#B5C4AC'
  neutral: '#F8F5EE'
  surface: '#F2EEE2'
  surface-soft: '#E6E8D6'
  card: '#FCFAF3'
  on-surface: '#383E36'
  muted: '#E9E7DC'
  muted-foreground: '#5F6B5D'
  border: '#DEDDD0'
  ring: '#5B775F'
  error: '#B8523F'
  error-hover: '#AD4E3C'
  primary-hover: '#577156'
  muted-hover: '#E2E0D4'

typography:
  display:
    fontFamily: Outfit
    fontSize: 40px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Outfit
    fontSize: 28px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Outfit
    fontSize: 22px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: -0.015em
  title:
    fontFamily: Outfit
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Figtree
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.55
  body-md:
    fontFamily: Figtree
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: Figtree
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Figtree
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.01em
  label-caps:
    fontFamily: Figtree
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: 0.14em

rounded:
  sm: 8px
  md: 14px
  lg: 20px
  xl: 28px
  2xl: 36px
  full: 9999px

spacing:
  base: 16px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 72px
  gutter: 20px
  margin: 20px

components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    rounded: '{rounded.xl}'
    padding: 16px
    typography: '{typography.label}'
  button-primary-hover:
    backgroundColor: '#577156'
  button-secondary:
    backgroundColor: '{colors.secondary}'
    textColor: '{colors.secondary-foreground}'
    rounded: '{rounded.full}'
    padding: 16px
  button-ghost:
    backgroundColor: 'transparent'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.full}'
    padding: 12px
  card:
    backgroundColor: '{colors.card}'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.xl}'
    padding: 20px
  card-soft:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.xl}'
    padding: 20px
  input:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.on-surface}'
    rounded: '{rounded.md}'
    padding: 14px
  checkbox:
    backgroundColor: '{colors.card}'
    rounded: '{rounded.sm}'
    size: 22px
  bottom-nav:
    backgroundColor: '{colors.card}'
    textColor: '{colors.muted-foreground}'
    rounded: '{rounded.full}'
    padding: 12px
  bottom-nav-active:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    rounded: '{rounded.full}'
    padding: 16px
  exercise-tile:
    backgroundColor: '{colors.card}'
    rounded: '{rounded.lg}'
    padding: 18px
  progress-day-complete:
    backgroundColor: '{colors.primary}'
    rounded: '{rounded.full}'
    size: 36px
  progress-day-partial:
    backgroundColor: '{colors.tertiary}'
    rounded: '{rounded.full}'
    size: 36px
  progress-day-pending:
    backgroundColor: '{colors.muted}'
    rounded: '{rounded.full}'
    size: 36px

colors-dark:
  primary: '#7FA383'
  primary-fg: '#222720'
  secondary: '#2E3830'
  secondary-fg: '#C4D4C0'
  tertiary: '#3D4F3E'
  neutral: '#1A1F1A'
  surface: '#222720'
  surface-soft: '#2A2F28'
  card: '#2A2F29'
  on-surface: '#E8E4D8'
  muted: '#2F342E'
  muted-fg: '#909E8D'
  border: '#3A3F39'
  ring: '#7FA383'
  error: '#E47868'
  error-hover: '#C05544'
  primary-hover: '#739777'
  muted-hover: '#383D38'
  shadow-soft: '0 4px 24px rgba(0,0,0,0.35)'

icons:
  library: heroicons
  source: https://heroicons.com
  variant-default: outline
  variant-active: solid
  size-default: 24px
  size-nav: 24px
  color: currentColor
---

# Verteae — Design System

## Overview

Verteae is a mobile-first wellness app for daily mobility, stretching and posture
correction. The interface should feel **calm, minimalist, premium and
unhurried** — closer to a meditation app than a fitness tracker. There is no
gamification, no streaks-as-pressure, no loud colors. Every screen is built to
make the daily routine feel **easy, pleasant and almost automatic**.

Target audience: adults who spend long hours sitting and want a low-friction
habit, not a workout. The emotional response we want: _relief, lightness,
Verteae focus_.

Inspirations: modern wellness apps, iOS-style clarity, lots of whitespace,
soft serif/sans pairings, breathing-rhythm animations.

## Colors

The palette is a **Sage & Cream** system rooted in warm off-white surfaces and
a single muted sage accent. It is intentionally low-saturation so the UI never
competes with the content or with the user's attention.

- **Primary — Sage (#5B775F):** the only color used for active CTAs and completed
  states. Used sparingly.
- **Secondary — Soft Sage (#D4DCCB):** chips, secondary buttons, gentle fills.
- **Tertiary — Mid Sage (#B5C4AC):** "partial" progress, subtle accents.
- **Neutral / Background — Cream (#F8F5EE):** the base canvas.
- **Surface (#F2EEE2) & Card (#FCFAF3):** tonal layers used instead of shadow.
- **On-surface — Deep Sage Ink (#383E36):** primary text. Never pure black.
- **Muted Foreground (#5F6B5D):** captions, metadata, inactive nav. Meets WCAG AA (4.5:1) on all surface tokens.
- **Error (#B8523F):** reserved exclusively for destructive confirmation.
- **Hover states:** subtle tonal shifts from the base token (~4–8% luminance), never dramatic jumps. Light: `primary-hover (#577156)`, `muted-hover (#E2E0D4)`, `error-hover (#AD4E3C)`. Used only on interactive elements, never as base fills.

A dark mode mirror exists — see [Dark Mode](#dark-mode) below.

## Typography

Two-font system, both modern geometric sans — chosen for softness and clarity
on small screens.

- **Display & headlines — Outfit (500):** rounded geometric sans for titles,
  greetings, section headers. Negative tracking (-0.02em) at large sizes for
  an editorial, premium feel.
- **Body & UI — Figtree (400 / 500):** highly readable humanist sans for body
  copy, labels, exercise instructions.
- **Caps labels — Figtree (600, 0.14em tracking):** used only for tiny
  section eyebrows ("HOY", "PROGRESO").

Never use serif. Never mix more than two weights per screen. Body copy never
goes below 13px.

## Layout

Mobile-first, single safe-area column with a max content width of **480px**
centered on larger viewports. The home screen follows a **hero + cards**
pattern: a calm hero block with today's status, then stacked cards for the
routine, progress and quick actions.

- **Grid:** single column, 20px horizontal margin, 16px vertical rhythm.
- **Spacing scale:** strict 4 / 8 / 16 / 24 / 32 / 48 / 72 px.
- **Bottom nav:** fixed pill nav floating 16px above the safe area.
- **Whitespace is a feature**, not a leftover — never fill empty space just
  because it exists.

## Elevation & Depth

Depth is conveyed through **tonal layers, not shadows**. The hierarchy is:

1. `background` (cream) — the canvas.
2. `surface` (warmer cream) — grouped sections.
3. `card` (near-white) — interactive surfaces.

A single `--shadow-soft` token exists for the floating bottom nav and modals
only — extremely diffuse, low-opacity, sage-tinted. Never use harsh black
shadows. Never stack more than one elevation level visually.

## Shapes

The shape language is **soft and rounded**, echoing breath and circular
motion. Every interactive surface has generous radius; nothing is sharp.

- `xl` (28px) for full-width primary buttons (visually pill-like at button height).
- Pills (`full`) for the bottom nav active indicator.
- `xl` (28px) for primary cards.
- `lg` (20px) for exercise tiles.
- `md` (14px) for inputs.
- Progress day-dots are perfect circles.

Never mix sharp and rounded corners in the same view.

## Components

- **Buttons:** primary is a sage pill with cream text; secondary is a soft
  sage pill; ghost is text-only with muted foreground. Minimum touch target
  48×48. Subtle 150ms ease on press, no bounce.
- **Cards:** flat, no border by default, 20px internal padding, `xl` radius.
  Use `card-soft` (surface-tinted) to group items without raising elevation.
- **Exercise tile:** card with leading circular icon, title (Outfit 18/500),
  duration label (Figtree 13/500 muted), and trailing circular checkbox.
  Completed tiles get a sage tint and a check; never a strikethrough.
- **Progress calendar:** circular day-dots — primary (complete), tertiary
  (partial), muted (pending). No numbers shouting at the user.
- **Bottom nav:** floating bar with 4 icon-only items; active item shows a
  filled sage circle (`bg-primary`, `text-primary-fg`, `rounded-full`, `p-4`)
  behind the icon. Inactive icons use `text-muted-fg`. All icons use the
  Outline variant regardless of state.
- **Inputs & switches:** surface-tinted backgrounds, sage ring on focus,
  no harsh borders.

### Action banner vs bottom sheet

Two separate shells — do **not** combine into one `mode` component:

| Shell             | Component           | Product use                                                                                 |
| ----------------- | ------------------- | ------------------------------------------------------------------------------------------- |
| **Action banner** | `app-action-banner` | Optional nudges (install, update available) — app stays usable                              |
| **Bottom sheet**  | `app-sheet`         | Blocking modals (time picker, exercise instructions, install steps, unrecoverable SW error) |

**Shared content tokens:** title `font-display text-title text-on-surface`; subtitle/body `font-body text-body-sm text-muted-fg`; CTAs via `app-button`.

**Action banner chrome:** top-aligned like toasts (`fixed top-5`, `max-w-sm`, centered); `bg-card border shadow-soft rounded-lg px-4 py-3`; CTAs in a horizontal `grid-cols-2` row (compact button padding). Slots: `[appActionBannerTitle]`, `[appActionBannerSubtitle]`, `[appActionBannerActions]`.

**Bottom sheet chrome:** backdrop `bg-black/40`; panel `bg-card shadow-soft rounded-t-xl p-5` + safe-area; slide-up 300ms; `max-h-[85dvh]`; CTAs stacked vertically. Slots: `[appSheetTitle]`, `[appSheetSubtitle]`, body, `[appSheetActions]`. Single projection slots only (never duplicate `ng-content` across `@if` branches).

## Icons

Icons come from **Heroicons** (v2, copied inline from [heroicons.com](https://heroicons.com)).
Always paste SVG markup into templates so Tailwind color utilities work via `currentColor`.

- **Default variant — Outline (24px):** used in all UI surfaces, nav inactive
  states, and content areas. Stroke-based, visually lighter.
- **Active/filled variant — Solid (24px):** used only for the active bottom-nav
  item and completed-state indicators. Heavier visual weight signals selection.
- **Mini — Solid (20px):** reserved for dense UI where 24px is too large
  (e.g., inline badges, chips).
- **Color:** always `currentColor` — set color via Tailwind `text-*` on the
  parent or the `<svg>` itself. Never hardcode fill/stroke colors in the SVG.
- **Accessibility:** decorative SVGs must include `aria-hidden="true"` on the
  `<svg>` element (WCAG 1.1.1). Apply when the icon accompanies visible text,
  illustrates a nearby heading, or sits inside a control that already has an
  accessible name (`aria-label`, link text, button label). Icon-only controls
  get the name on the `<button>` / `<a>`, not on the SVG.
- **Size:** render at exactly 24×24 (or 20×20 mini). Do not scale up — the
  stroke weight is tuned for those sizes.
- Source variants: Outline (24px), Solid (24px), Mini Solid (20px) — copy from the site; do not add the npm package.

## Dark Mode

All design tokens are overridden under the `.dark` CSS class on `<html>`. The
palette shifts to deep sage greens with a softened, lighter sage accent so it
never glows against dark backgrounds.

- Neutral canvas: `#1A1F1A` — surface: `#222720` — card: `#2A2F29`
- Primary (active/CTA): `#7FA383` (lighter, desaturated)
- Primary foreground: `#222720` (deep ink on sage fills — cream fails contrast in dark mode)
- On-surface text: `#E8E4D8` — muted text: `#909E8D`
- Hover states darken slightly from base (never lighten): `primary-hover (#739777)`, `muted-hover (#383D38)`, `error-hover (#C05544)`
- Shadow deepens: `0 4px 24px rgba(0,0,0,0.35)`

Implementation rules:

- **Never use `dark:` Tailwind utilities.** CSS custom properties are redefined
  under `.dark { ... }` in `styles.css`; all token classes adapt automatically.
- Toggle via `ThemeService.apply(boolean)`, which uses `document.startViewTransition()`
  for an S-curve sweep animation (skipped when `reduceAnimations` is on).
- The `reduce-animations` class on `<html>` collapses all transitions to `1ms`
  and respects `prefers-reduced-motion` at the media query level.

## Do's and Don'ts

- **Do** keep primary sage for one action per screen — usually "Empezar".
- **Do** use tonal layers (background → surface → card) for hierarchy.
- **Do** animate slowly: 200–600ms eases, breathing-rhythm timing.
- **Do** treat whitespace as content. Let screens breathe.
- **Do** write copy in a calm, human tone ("Hoy es un buen día para moverte").

- **Don't** add streak counters, badges, points, or competitive language.
- **Don't** use red/orange except for destructive confirmation.
- **Don't** use shadows for hierarchy — use tonal layers.
- **Don't** mix rounded pills with sharp rectangles in the same view.
- **Don't** exceed two font weights per screen.
- **Don't** use pure black (#000) or pure white (#FFF) anywhere.
- **Don't** stack more than 3 cards without a section break.
