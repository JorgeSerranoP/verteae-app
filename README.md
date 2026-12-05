<p align="center">
  <img src="public/icon.svg" alt="Verteae" width="88" />
</p>

<h1 align="center">Verteae</h1>

<p align="center">
  Short routines for posture and mobility.<br />
  A few minutes, in the gap you already have.
</p>

<p align="center">
  <a href="https://app.verteae.com"><strong>Open the app</strong></a>
</p>

<p align="center">
  <a href="https://github.com/JorgeSerranoP/verteae-app/actions/workflows/ci.yml"><img src="https://github.com/JorgeSerranoP/verteae-app/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <img src="https://img.shields.io/badge/Angular-21-dd0031?style=flat-square&logo=angular&logoColor=white" alt="Angular 21" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Node.js-22-3c873a?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 22" />
</p>

<p align="center">Personal project, in active development.</p>

Verteae is a mobile web app for people who sit most of the day and want a calm habit, not a workout. You pick a goal, get a short routine, and keep a light record of the days you showed up. The interface is in Spanish. Nothing nags you about a streak, and you can start without creating an account.

## Screenshots

| Home                                                                                 | Routine session                                                                     | Progress                                                                              |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/home.png" alt="Home, with today's routine" width="220" /> | <img src="docs/screenshots/session.png" alt="Guided routine session" width="220" /> | <img src="docs/screenshots/progress.png" alt="Month of completed days" width="220" /> |

## What you can do

- Finish a short onboarding (goal and time of day) and get a routine that matches
- Follow one of six routines — at a desk, on the floor, in the morning or in the evening — with a guided session
- See the week and the month you have already done
- Stay anonymous, or link Google or a magic link when you want the data on another device
- Install it on your phone, switch to dark mode, and turn on an optional reminder
- Decide whether anonymous product analytics (PostHog) is on or off

## How it's built

The client is an [Angular 21](https://angular.dev) single-page app: standalone components, signals, and lazy routes, styled with [Tailwind CSS v4](https://tailwindcss.com) and a small sage-and-cream design system. It is hosted as a static site on [Vercel](https://vercel.com).

[Supabase](https://supabase.com) is the only backend (Auth, Postgres, and one Edge Function for reminders). The browser talks to it with the public anon key; access is enforced with row-level security. Completed days are stored on the device and merged with the cloud when a session exists, so a routine can be finished before anything is uploaded.

It is also an installable PWA. Web Push reminders and the service worker ship in the production build.

## Run it locally

You need [Node.js 22](https://nodejs.org/) and a Supabase project. Use the anon (publishable) key.

```bash
git clone https://github.com/JorgeSerranoP/verteae-app.git
cd verteae-app
npm ci
cp src/environments/environment.example.ts src/environments/environment.ts
```

Put your project URL and anon key in `environment.ts`. The push and analytics fields can stay empty.

```bash
npm start
```

Then open [http://localhost:4200](http://localhost:4200).

`npm start` reads that local file. It does not read shell variables. `npm run build` generates the same file from `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Reminders and the service worker are part of the production build and only work over HTTPS, so they do not run on the dev server. Details are in [DEPLOYMENT.md](./DEPLOYMENT.md).

## Scripts

| Command                | What it does                                             |
| ---------------------- | -------------------------------------------------------- |
| `npm start`            | Dev server at http://localhost:4200                      |
| `npm run build`        | Production build (env, service worker, version, sitemap) |
| `npm test`             | Unit tests (Vitest)                                      |
| `npm run lint`         | Lint the project                                         |
| `npm run format`       | Format the repo with Prettier                            |
| `npm run format:check` | Check formatting without writing                         |
| `npm run verify`       | Format check and lint, same gate as CI                   |

## In the repo

```
src/app/features/   home, routine, history, settings, onboarding
src/app/shared/     components, services, models, utils
public/             icons, fonts, exercise art
supabase/           SQL migrations and the push function
```

The four tabs are Inicio, Rutina, Progreso, and Ajustes. Deeper notes live next to the code, not in this page:

|                                      |                                          |
| ------------------------------------ | ---------------------------------------- |
| [AGENTS.md](./AGENTS.md)             | Architecture, conventions, and data flow |
| [DESIGN.md](./DESIGN.md)             | Visual system                            |
| [DEPLOYMENT.md](./DEPLOYMENT.md)     | Vercel, Supabase, env vars, and push     |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Issues and pull requests                 |
| [LICENSE](./LICENSE)                 | All rights reserved                      |
