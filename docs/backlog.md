# Backlog consolidado — Verteae

> Documento único de trabajo que fusiona los hallazgos de [`docs/audit-architecture.md`](./audit-architecture.md) y [`docs/audit-frontend.md`](./audit-frontend.md), eliminando duplicados y agrupando por categoría. Cada ítem indica evidencia (auditorías de origen), impacto, esfuerzo y prioridad.
>
> **Prioridades**
>
> - **P0** — Bloqueante / pérdida silenciosa de datos / bloquea otras mejoras / quick win con impacto desproporcionado.
> - **P1** — Alto impacto en usuario o riesgo técnico; abordar en el ciclo inmediato.
> - **P2** — Importante a medio plazo; mejoras de robustez, UX o mantenimiento.
> - **P3** — Limpieza, deuda estructural no urgente, decisiones direccionales.
>
> **Esfuerzo**: Bajo (≤ ½ día) · Medio (1–3 días) · Alto (> 1 sprint).
>
> _Leyenda_: `Arch §X.Y` = `audit-architecture.md`. `Front §X.Y` = `audit-frontend.md`.

---

## Índice

1. [Infraestructura y proceso](#1-infraestructura-y-proceso)
2. [Arquitectura](#2-arquitectura)
3. [Frontend (Angular)](#3-frontend-angular)
4. [Rendimiento](#4-rendimiento)
5. [Seguridad](#5-seguridad)
6. [UX/UI](#6-uxui)
7. [Accesibilidad](#7-accesibilidad)
8. [SEO](#8-seo)
9. [Supabase / Backend](#9-supabase--backend)
10. [Resumen ejecutivo](#10-resumen-ejecutivo)

---

## 1. Infraestructura y proceso

### INFRA-01 — Configurar ESLint (`@angular-eslint` + `typescript-eslint`) ✅

- **Estado.** Hecho (2026-06-28).
- **Descripción.** Configuración flat en `eslint.config.js`: `@eslint/js` recommended, `typescript-eslint` (recommended + stylistic), `angular-eslint` (`tsRecommended`, `templateRecommended`, `templateAccessibility`), `eslint-config-prettier`, reglas de selectores `app-*`, `@angular-eslint/sort-lifecycle-methods`. Target `lint` en `angular.json`; script `npm run lint`. Errores iniciales corregidos; helper `parseStoredJson` en `shared/utils/storage.utils.ts`.
- **Evidencia.** Arch §6.3.
- **Impacto.** Detecta automáticamente muchos de los problemas listados (selectores, outputs nativos, accesibilidad básica de plantillas, lifecycle hooks).
- **Esfuerzo.** Bajo · **Prioridad.** ~~P0~~ cerrado.

### INFRA-02 — Pipeline mínima de CI (`format:check`, `lint`) ✅

- **Estado.** Hecho (2026-06-28). Tests omitidos de forma explícita hasta **INFRA-03**; build solo en Vercel (no en CI).
- **Descripción.** Workflow `.github/workflows/ci.yml`: dispara en `push` y `pull_request` a `main`; job `verify` con `npm ci` → `format:check` → `lint`. Job `bump` (solo push a `main`) auto-incrementa PATCH. Flujo actual del proyecto: push directo a `main` (solo dev); CI como red de seguridad paralela a Vercel.
- **Evidencia.** Arch §6.5.
- **Impacto.** Las convenciones de `AGENTS.md` (formato, lint) se verifican en cada push a `main`. Añadir `npm test` cuando **INFRA-03** deje la suite en verde. Build de producción corre en Vercel con env vars propias.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P0~~ cerrado (pendiente incluir tests).

### INFRA-03 — Resucitar tests (Vitest) — spec único roto, cobertura mínima

- **Estado.** Parcial (2026-07-01): añadido `supabase-error.utils.spec.ts` (7 tests). `app.spec.ts` sigue roto (`matchMedia`); no está en CI.
- **Descripción.** `src/app/app.spec.ts` espera `'Hello, app-correccion-postural'` (texto inexistente) ⇒ falla seguro. Vitest configurado; falta suite amplia y activar `npm test` en CI.
- **Evidencia.** Arch §6.4, Front §16.1.
- **Impacto.** Cero red de seguridad para refactors. Las utilidades puras (`calendar.utils`, `exercise.utils`) y los servicios signal-first (`progress`, `routine`, `settings`) son trivialmente testeables ⇒ 30 tests bien elegidos cambian la confianza del proyecto.
- **Esfuerzo.** Medio · **Prioridad.** P0.

### INFRA-04 — Endurecer `tsconfig` (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) ✅

- **Estado.** Cerrado (2026-07-03).
- **Descripción.** El proyecto activa `strict` y `noPropertyAccessFromIndexSignature`, pero no `noUncheckedIndexedAccess`, que detectaría accesos tipo `routines[0]` como posibles `undefined` (`routine.service.ts:51,72`).
- **Hecho.** Activados `noUncheckedIndexedAccess` y `exactOptionalPropertyTypes` en `tsconfig.json`; corregidos 10 sitios (routine/quote/time-picker/seo/supabase/dialog utils).
- **Evidencia.** Arch §6.6.
- **Impacto.** Captura una clase completa de bugs de "índice asumido existente" muy aplicables a esta base (calendarios, semanas, ejercicios).
- **Esfuerzo.** Medio (marca decenas de sitios; aplicar gradual) · **Prioridad.** P2.

### INFRA-05 — Limpiar dependencias y assets sin uso ✅

- **Estado.** Cerrado (2026-07-02).
- **Descripción.** (a) `heroicons` está instalado pero `rg "from 'heroicons"` no devuelve nada — todos los SVG están copiados a mano. (b) `public/Icon.png` pesa 2 077 716 bytes y no se referencia en `index.html` ni `site.webmanifest`.
- **Hecho.** Eliminada dependencia `heroicons`, borrado `public/Icon.png` (~2 MB), actualizados `AGENTS.md` y `DESIGN.md`.
- **Evidencia.** Arch §6.9, §6.10, Front §6.5.
- **Impacto.** ~2 MB innecesarios en cada deploy y en cache del Service Worker; ruido en `node_modules`. Borrar o usar de verdad.
- **Esfuerzo.** Bajo · **Prioridad.** P1.

### INFRA-06 — Sincronizar `AGENTS.md` con el código real ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** `AGENTS.md` tenía deriva (effects en `app.ts`, "prompt" en `VERSION_READY`, sin documentar toasts). Mantener alineado tras cambios de arquitectura.
- **Hecho.** Sincronizado con código real: `SeoService`, `InstallService`, `verteae.install`, componentes PWA/install, utils y constants faltantes, excepción documentada en shell de `/routine`. Runbook de deploy extraído a [`DEPLOYMENT.md`](../DEPLOYMENT.md) en raíz; `AGENTS.md` adelgazado (~280 líneas operativas).
- **Evidencia.** Arch §6.11.
- **Impacto.** Documentación de referencia para humanos y agentes ya no da seguridad falsa.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

### INFRA-07 — `ngsw-config.json` con placeholder `example.supabase.co`

- **Descripción.** El fichero commiteado contiene `https://example.supabase.co/**`. Lo regenera `scripts/generate-ngsw-config.mjs`, pero un `ng build` directo deja la URL placeholder y rompe el cache de la API en producción.
- **Evidencia.** Arch §6.7.
- **Impacto.** Footgun de deploy. Mejor `ngsw-config.template.json` + el real gitignorado.
- **Esfuerzo.** Bajo · **Prioridad.** P2.

---

## 2. Arquitectura

### ARCH-01 — Operaciones críticas sin feedback / persistencia ✅ (parcial)

- **Estado.** Parcial (2026-07-01). Ver **UX-01** para el sistema de toasts.
- **Hecho.**
  - `SettingsProfile.onNameCommit()` persiste `name` en Supabase con toast éxito/error.
  - `RoutineSession.onAllCompleted()` hace `await saveSession()` + toast/copy si falla sync.
  - `Onboarding.confirm()` hace `await saveProfile()`; no navega si falla; opción "Continuar sin sincronizar".
  - Bootstrap (`app.config.ts`) toastea fallos de auth/carga parcial (ya no traga errores).
  - `SettingsAccountDanger.confirmDelete()` borra en cloud **antes** que local.
- **Pendiente.**
  - `settings.service.ts` / `user.service.ts` → `catch {}` vacíos en parseo localStorage.
  - Cola/reintento offline para sesiones no sincronizadas (hoy solo copy en resumen + repetir sesión el mismo día).
- **Evidencia.** Arch §1.4, §1.5; Front §12.1.
- **Esfuerzo.** Bajo (resto) · **Prioridad.** ~~P0~~ cerrado en lo crítico; pendientes → P2.

### ARCH-02 — Romper `SupabaseService` en repositorios por agregado

- **Descripción.** `src/app/shared/services/supabase.service.ts` (289 líneas) mezcla 5 dominios: Auth, Profile, Sessions, Suggestions, Push. Las secciones internas `─── Auth ───`, `─── Profile ───`, … lo evidencian. Viola SRP, impide mockear por dominio en tests, fuerza a cualquier consumidor a arrastrar todo Supabase y bloquea una eventual sustitución del backend.
- **Evidencia.** Arch §1.1, Front §1.1.
- **Impacto.** Es la decisión arquitectónica que más limita la testabilidad y la separación de capas; habilita ARCH-03, ARCH-04, BACK-01, TYPE-01 y el patrón Repository (ARCH-05).
- **Esfuerzo.** Medio · **Prioridad.** P1.

### ARCH-03 — Persistencia duplicada (`localStorage` + Supabase) sin abstracción Repository

- **Descripción.** `UserService`, `SettingsService` y `ProgressService` sincronizan a `localStorage` por su cuenta vía `effect()`. En paralelo, `Onboarding`, `RoutineSession` y `PushService` escriben a Supabase. El bootstrap fusiona nube → local (`app.config.ts:32-45`), pero las escrituras posteriores no tienen política común. Si una llamada a Supabase falla, el usuario no se entera; si dos pestañas escriben distinto, gana la última.
- **Evidencia.** Arch §1.3; relacionado con Front §5.4.
- **Impacto.** Fuente principal de inconsistencias silenciosas. Una capa `Repository<T>` con _write-through_ / cola offline da una política única y permite reintentos.
- **Esfuerzo.** Alto · **Prioridad.** P2.

### ARCH-04 — `SwUpdate` recarga la página sin avisar al usuario ✅

- **Estado.** Cerrado (2026-07-03).
- **Descripción.** `app.ts` ejecutaba `window.location.reload()` directamente al emitir `VERSION_READY`. Si el usuario estaba rellenando feedback o terminando una sesión, perdía su input.
- **Hecho.** `UpdateService` + `<app-update-sheet>`: sheet compacto sin backdrop en `VERSION_READY` (Actualizar / Ahora no); sheet modal en `unrecoverable` (Recargar). `applyUpdate()` usa `activateUpdate()` antes del reload.
- **Evidencia.** Arch §1.6, Front §17.1.
- **Impacto.** El usuario controla cuándo actualizar; no pierde estado in-flight al desplegar.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P1~~ cerrado.

### ARCH-05 — Extraer `persistentSignal(key, schema, defaults)` (3 servicios duplican el patrón)

- **Descripción.** `user.service.ts`, `settings.service.ts` y `progress.service.ts` repiten: lectura inicial con `JSON.parse` envuelta en `try/catch {}`, validación a mano con `typeof`/`Array.isArray`, y `effect()` que reescribe el blob completo en cada cambio (también tras la hidratación inicial → write idempotente, eco entre pestañas si se introduce `BroadcastChannel`). ~80 líneas redundantes.
- **Evidencia.** Arch §3.1, Front §1.4, §5.4.
- **Impacto.** Quita ~80 LOC duplicadas, abre la puerta a SSR/tests y elimina los `catch {}` huérfanos. Pre-requisito ideal para validación con schema (TYPE-02).
- **Esfuerzo.** Bajo · **Prioridad.** P2.

### ARCH-06 — `linkWithMagicLink` no es un magic link real

- **Descripción.** `supabase.service.ts:83-86` usa `auth.updateUser({ email })`, que dispara el flujo de **cambio de email** de Supabase, no un sign-in OTP. La opción documentada para vincular cuentas anónimas es `signInWithOtp` con `shouldCreateUser: false` (o el flujo correspondiente según template).
- **Evidencia.** Arch §1.7.
- **Impacto.** UX engañosa (la UI lo llama "Enlace mágico"); posible fricción al verificar.
- **Esfuerzo.** Bajo · **Prioridad.** P2.

### ARCH-07 — Sign-in anónimo en cada arranque (genera MAU por visita) ✅

- **Descripción.** `app.config.ts:32-33` ejecuta `signInAnonymously()` en `provideAppInitializer`. Aunque se reusa la sesión si ya existe, el primer hit siempre crea una fila en `auth.users`. Documentación de Supabase recomienda "lazy anon sign-in" justo antes de la primera escritura.
- **Hecho.** Bootstrap solo hidrata si hay sesión persistida (`getSession()`). `ensureAnonymousSession()` crea el usuario anónimo en la primera escritura (`saveProfile` / `saveSession` / push / sugerencias / link cuenta). `signOut` / `resetAllUserData` ya no crean un anon inmediato.
- **Evidencia.** Arch §1.8, §9.2.
- **Impacto.** Cada visitante consume MAU y deja basura en `auth.users`. Coste depende del crecimiento esperado.
- **Esfuerzo.** Medio · **Prioridad.** ~~P2~~ cerrado.

### ARCH-08 — `RoutineDataService` es un wrapper sin valor

- **Descripción.** El servicio entero envuelve `return ROUTINES`. Sin asincronía, sin cache, sin filtros. La Angular Style Guide desaconseja servicios "anémicos".
- **Evidencia.** Arch §3.2, Front §1.2.
- **Impacto.** O se elimina (importar `ROUTINES` directamente), o se aprovecha como punto de extensión (Observable/signal filtrado por dificultad/objetivo).
- **Esfuerzo.** Bajo · **Prioridad.** P3.

### ARCH-09 — Sin capa de dominio explícita ni casos de uso

- **Descripción.** Todo vive bajo `src/app/shared/{models,services,data,utils}`. No se distingue entidad de dominio, caso de uso (p. ej. `CompleteSession`, `EnableReminders`) e infraestructura. Hoy los componentes orquestan flujos cross-service (`SettingsRoutine.onRemindersToggle` decide simultáneamente persistir setting y llamar push).
- **Evidencia.** Arch §1.2, §5.1.
- **Impacto.** Recomendación contextual: en un MVP solo postergarla es válido, pero documentar la decisión evita que crezca mal. Si el roadmap contempla multi-tenant/social, conviene invertir cuanto antes.
- **Esfuerzo.** Alto · **Prioridad.** P3.

### ARCH-10 — `shared/` agrupa por tipo, no por dominio

- **Descripción.** `shared/models`, `shared/services`, `shared/data`, `shared/utils`. La Angular Style Guide moderna recomienda agrupar por contexto (`core/auth`, `core/storage`, `domain/routine`…), reservando `shared/` para piezas verdaderamente reutilizables entre features.
- **Evidencia.** Arch §2.1.
- **Impacto.** A medida que el dominio crezca, `shared/services/` se vuelve un cajón de sastre.
- **Esfuerzo.** Medio · **Prioridad.** P3.

### ARCH-11 — Definición de tabs duplicada entre `app.routes.ts` y `nav-bar.html` ✅

- **Estado.** Cerrado (2026-07-02).
- **Descripción.** `nav-bar.html` repetía 4 bloques idénticos; `app.routes.ts` derivaba `TAB_PATHS` con un filtro frágil (`canActivate?.includes(requiresOnboarding)`) desacoplado del nav (relacionado con FE-01).
- **Hecho.** `shared/constants/nav-tabs.constants.ts` como fuente única: `NAV_TABS`, `TAB_PATHS`, `buildTabRoutes()`. Rutas tab generadas en `app.routes.ts`; ruta `/settings` movida desde `settings.routes.ts` (solo deep routes allí). Nav-bar consume `NAV_TABS` vía `<app-nav-tab>`.
- **Evidencia.** Arch §2.4, Front §7.2.
- **Impacto.** DRY + Single Source of Truth; añadir un tab = una entrada en `nav-tabs.constants.ts`.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P2~~ cerrado.

---

## 3. Frontend (Angular)

### FE-01 — `nav-bar.html` repite 4 bloques casi idénticos (≈ 150 LOC) ✅

- **Estado.** Cerrado (2026-07-02).
- **Descripción.** Cuatro `<a routerLink>` con la misma estructura (contenedor + span de fondo activo + SVG + `routerLinkActive`). Variables locales (`#homeRla="routerLinkActive"` etc.). Solo cambian path, label y SVG. Adicionalmente, la pestaña _Home_ usaba `[routerLinkActiveOptions]="{ exact: true }"` y las otras no, lo que activaba "Rutina" en `/routine/session`.
- **Hecho.** Componente `<app-nav-tab>` data-driven con `@for` sobre `NAV_TABS` (~75 % menos LOC en nav-bar). Rutina con `exact: true`. Host `display: contents` para preservar bounce y flex layout. Ver **ARCH-11** para la fuente única de tabs/rutas.
- **Evidencia.** Arch §4.1, §8.2, Front §2.1.
- **Impacto.** Elimina la mayor concentración de duplicación visible en la UI.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P1~~ cerrado.

### FE-02 — `AppButton` / `AppButtonSecondary` duplicados y sin proyección de contenido ✅

- **Estado.** Cerrado (2026-07-03).
- **Descripción.** `button.ts` y `button-secondary.ts` exponen APIs casi idénticas (`label`, `disabled`, `clicked`). El consumidor no puede pasar contenido proyectado (icono + texto), `type="submit"`, atributos ARIA adicionales ni el `MouseEvent` real ⇒ hay puntos como `account-link.html` donde se pinta un `<button>` a mano para Google.
- **Hecho.** Un único `<app-button variant="primary|secondary">` con proyección de contenido, `type` opcional y `(click)` nativo por burbujeo. Eliminado `app-button-secondary`; ~15 consumidores migrados. Botón Google en `account-link` queda manual (fuera de variantes `primary`/`secondary`).
- **Evidencia.** Arch §4.3, Front §2.6.
- **Impacto.** Composición duplicada vs. un único `<button appButton variant="primary|secondary">` con projection. Habilita reutilización real y simplifica el sistema de diseño.
- **Esfuerzo.** Medio · **Prioridad.** ~~P2~~ cerrado.

### FE-03 — Patrón "fila de ajustes con chevron" duplicado en `help`, `legal`, `account-danger` ✅

- **Estado.** Cerrado (2026-07-03).
- **Descripción.** El mismo SVG chevron y el mismo `button flex w-full py-4` se copian en `help.html`, `legal.html` y partes de `account-link.html`. `SettingsDangerRow` existe pero solo en `account-danger`. Un `SettingsLinkRow [label] [routerLink]` consolidaría todo.
- **Hecho.** Componente `<app-settings-link-row>` con `label`, `routerLink`, `borderTop` opcional y chevron unificado. `help` y `legal` migrados a `routerLink` declarativo (eliminado `Router` + métodos `goTo*`). `SettingsDangerRow` se mantiene aparte (patrón destructivo con confirmación, no navegación).
- **Evidencia.** Arch §4.2.
- **Impacto.** Consistencia visual, posibilidad de añadir flecha animada / estado disabled en un único punto.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P2~~ cerrado.

### FE-04 — Calendarios mensual y semanal: 5 ramas `@if/@else if` por estado ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** `month-calendar.html` y `week-calendar.html` duplican el bloque `<div role="img">…<span>` para cada estado (`complete`, `today-complete`, `today`, `pending`, `future/empty`). Anti-patrón de "HTML como mapa de estilos". Un `<app-calendar-day [state]>` con un `Record<DayState, string>` unifica ambos templates.
- **Hecho.** `<app-calendar-day>` (`CalendarDayCell`) con mapas `CELL_CLASS` / `TEXT_CLASS`; week + month consumen el componente.
- **Evidencia.** Front §2.3.
- **Impacto.** Reduce dos templates a una iteración limpia y unifica accesibilidad (`role` + `aria-label`).
- **Esfuerzo.** Bajo–Medio · **Prioridad.** ~~P2~~ cerrado.

### FE-05 — Diálogos copian focus trap + Escape + restore focus ✅

- **Descripción.** `time-picker.ts` (104 LOC) e `instructions-sheet.ts` (89 LOC) repiten `viewChild('dialogPanel')`, `savedFocus`, `onDocumentKeydown`, `effect` para abrir/cerrar y `dialog.utils.ts`. Uno usa `inert` y elemento HTML `<dialog>`; el otro no.
- **Hecho.** Directiva `[appDialog]` / `(appDialogClosed)` en `shared/directives/dialog.directive.ts` (`AppDialog`): Escape + focus trap + restore focus. Consumida por `time-picker` e `instructions-sheet`. Sheet de instrucciones con `aria-labelledby` + `aria-describedby`.
- **Evidencia.** Front §2.4.
- **Impacto.** Una `Directive [appDialog]` encapsula open/close + focus + Escape con UX/a11y consistentes.
- **Esfuerzo.** Medio · **Prioridad.** ~~P2~~ cerrado.

### FE-06 — Componentes con instantáneas de `new Date()` que nunca se refrescan

- **Descripción.** `home/greeting.ts:12`, `home/quote-card.ts:44`, `home/week-calendar.ts:16`, `history/stats.ts:15`, `history/month-calendar.ts:16` capturan `now = signal(new Date())` solo al construirse. Una PWA instalada cruza medianoche con la app abierta y sigue diciendo "Buenas noches" por la mañana, no se actualiza el resaltado de "hoy", no cambia la frase del día. Además, en `month-calendar` el `todayKey` recalculado dentro de `progress.getDayState` sí captura `new Date()` cada vez ⇒ estado inconsistente.
- **Evidencia.** Arch §4.5, Front §2.8.
- **Impacto.** Bugs reales pero sutiles. Un `TimeService.now` actualizado por minuto / `visibilitychange === 'visible'` resuelve a coste mínimo.
- **Esfuerzo.** Bajo · **Prioridad.** P2.

### FE-07 — Adoptar `ChangeDetectionStrategy.OnPush` por defecto y planificar Zoneless ✅

- **Descripción.** Solo `ReminderPreferencesCard` declara `OnPush`. El resto (~35 componentes) usa estrategia por defecto. El proyecto sigue ejecutando con Zone.js (no se configura `provideZonelessChangeDetection`), pese a ser 100 % signals y cumplir prerequisitos del modo zoneless estable de Angular 20+.
- **Hecho.** `ChangeDetectionStrategy.OnPush` en todos los componentes. Zoneless queda pendiente (tras FE-08 timers) — no activar `provideZonelessChangeDetection` aún.
- **Evidencia.** Arch §4.4, §6.2, Front §5.1.
- **Impacto.** Adoptar OnPush universal y migrar a zoneless reduce CPU y prepara la app para Angular del futuro próximo. **Orden restante**: 1) FE-08 (timers), 2) zoneless.
- **Esfuerzo.** Medio · **Prioridad.** ~~P1~~ cerrado (OnPush); zoneless abierto vía FE-08 → follow-up.

### FE-08 — `exercise-timer` con `setInterval` puede acumular drift

- **Descripción.** `exercise-timer.ts:46-58` decrementa una variable interna `current` por tick de 1000 ms sin medir `performance.now()`. La sesión global (`session.ts:36`) sí mide tiempo real ⇒ UX inconsistente. Pestaña en background → throttle del navegador → divergencia entre timer del ejercicio y duración real. Además, dos `effect()` con `setInterval` no se reconcilian limpiamente si `durationSeconds` cambia a mitad de cuenta.
- **Evidencia.** Arch §8.1, Front §5.2.
- **Impacto.** Precisión del workout (sesiones largas). Anclar a `Date.now()` (drift-free) y `requestAnimationFrame` cuando esté visible.
- **Esfuerzo.** Bajo · **Prioridad.** P2.

### FE-09 — Adoptar Reactive Forms o Signal Forms (Angular 21) en lugar del patrón ad-hoc ✅

- **Descripción.** `account-link.ts`, `feedback.ts`, `settings/profile.ts` usan `(input)="handler($event)"` con `(event.target as HTMLInputElement).value`, regex inline (email), validación duplicada (longitud de feedback definida en `canSubmit` y revalidada en `submit()`), y mensajes en signals manuales. Ni un solo `<form>` semántico → sin submit por Enter, sin `aria-invalid`/`aria-describedby`, sin `Validators.email`.
- **Hecho.** Signal Forms (`@angular/forms/signals`: `form`, `FormField`, `submit`, `email`, `required`, `maxLength`, `validate`) en `account-link`, `feedback` y `settings/profile`. Formularios semánticos con `type="submit"`, errores con `aria-invalid` / `aria-describedby`.
- **Evidencia.** Arch §7.4, Front §3.3, §8.1, §8.2, §8.3, §15.2.
- **Impacto.** Convención fuerte de usabilidad; mejora a11y y reduce código duplicado.
- **Esfuerzo.** Medio · **Prioridad.** ~~P1~~ cerrado.

### FE-10 — Sub-componente: `RoutineSessionExerciseTile` mezcla 3 vistas (113 LOC)

- **Descripción.** Los estados COMPLETED / ACTIVE / PENDING viven como tres bloques `@if/@else if/@else` con sus propios SVG, clases y ARIA en el mismo template. "God template" presentacional.
- **Evidencia.** Front §2.5.
- **Impacto.** Extraer `ExerciseTilePending` / `ExerciseTileActive` / `ExerciseTileCompleted` reduce complejidad y permite tests visuales independientes. Opcional si el componente no va a crecer.
- **Esfuerzo.** Bajo–Medio · **Prioridad.** P3.

### FE-11 — `RoutineSessionExerciseStepper` mezcla efectos de UI y reglas de dominio

- **Descripción.** `exercise-stepper.ts:32-52` mezcla avance de índice y marcado de completado, acoplado al tipo `Exercise`. Convertirlo en una _state machine_ extraíble (`SessionProgress`) facilita test y reuso si en el futuro se añade "saltar ejercicio" / "pausa".
- **Evidencia.** Arch §4.6.
- **Impacto.** Testabilidad y extensibilidad.
- **Esfuerzo.** Medio · **Prioridad.** P3.

### FE-12 — `faq.html` y otras páginas estáticas con duplicación de markup

- **Descripción.** `faq.html` (127 LOC) repite el patrón `<details>` + SVG chevron 6 veces con contenido en duro. `privacy.html` (11 KB) y `terms.html` (9 KB) viven en templates Angular ⇒ recompilación por cualquier cambio editorial. Extraer `FAQ_ITEMS = [{q, a}]` y mover legal a Markdown estático servido como asset (o Supabase Storage) permitiría editar sin re-deploy.
- **Evidencia.** Arch §4.7, Front §2.2.
- **Impacto.** Bundle JS más ligero en esas rutas y workflow editorial desacoplado del despliegue. Depende de la cadencia editorial.
- **Esfuerzo.** Medio · **Prioridad.** P3.

### FE-13 — Componentes que solo navegan deberían usar `routerLink` ✅

- **Estado.** Cerrado (2026-07-03). Parcialmente avanzado con FE-03 (`SettingsHelp`, `SettingsLegal`).
- **Descripción.** `SettingsHelp`, `SettingsLegal`, `SettingsTerms`, `SettingsProfile.goToAccountLink`, `HomeRoutineCard.changeRoutine`, etc. inyectan `Router` solo para emitir `router.navigate(['/x'])`. Pierden middle-click, scroll preservado, `routerLinkActive` gratuito.
- **Hecho.** Migrados a `routerLink` declarativo: `SettingsTerms`, `SettingsProfile`, `SettingsFeedback`, `SettingsAccountLink`, `HomeRoutineCard` (`changeRoutine` + CTA con `selectRoutine` en `(click)`), `Routine`/`RoutineTile`. `AppButton` admite `routerLink` opcional (renderiza `<a>`). Navegación programática tras async (onboarding, delete cuenta, fin de sesión) se mantiene con `Router`.
- **Evidencia.** Front §2.7.
- **Impacto.** Menos código TS, menos imports, menos superficie a testear.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

### FE-14 — `Onboarding.confirm()` hace 5 escrituras consecutivas a `SettingsService`

- **Descripción.** `onboarding.ts` mantiene `selectedGoal`, `reminderTime`, `remindersEnabled`, `activeDays` como drafts locales; en `confirm()` ejecuta 5 setters de `SettingsService`, cada uno disparando el `effect` de persistencia ⇒ 5 writes a `localStorage`.
- **Evidencia.** Front §2.9.
- **Impacto.** Un `SettingsService.applyOnboarding(payload)` con `update()` único deja transacción atómica y limita el ruido cuando se conecte con la nube.
- **Esfuerzo.** Bajo · **Prioridad.** P3.

### FE-15 — Conflicto de nombres `Routine` (modelo) vs `Routine` (página)

- **Descripción.** `features/routine/routine.ts` exporta `class Routine`; `models/routine.model.ts` exporta `interface Routine`. La página obliga a `import { Routine as RoutineModel }`. Misma situación en `features/settings/components/routine/routine.ts → SettingsRoutine`. Naming inconsistente, alias forzados.
- **Evidencia.** Arch §2.2, Front §1.3.
- **Impacto.** Sufijo `Page`/`Component` o renombrar el modelo (`RoutineDefinition`) elimina la fricción.
- **Esfuerzo.** Bajo · **Prioridad.** P2.

### FE-16 — Settings mezcla `components/` con páginas profundas al mismo nivel

- **Descripción.** `account-link/`, `faq/`, `feedback/`, `contact/`, `privacy/`, `terms/` cuelgan al lado de `components/`. AGENTS.md lo justifica, pero conviene un sufijo `-page` o subcarpeta `pages/`.
- **Evidencia.** Arch §2.3.
- **Impacto.** Convención más clara.
- **Esfuerzo.** Bajo · **Prioridad.** P3.

### TYPE-01 — Tipos de Supabase con `as` en vez de validación runtime

- **Descripción.** `supabase.service.ts:107` (`return data as ProfileData`), `:155` (`data.map((row: { date: string }) => row.date)`). Sin validación runtime, un cambio de schema o un usuario que manipule la DB deja a la app en estado inconsistente sin que TypeScript lo detecte.
- **Evidencia.** Arch §7.1, Front §3.1.
- **Impacto.** Protege contra rotos de contrato; necesario antes de retirar `as`.
- **Esfuerzo.** Medio · **Prioridad.** P2.

### TYPE-02 — Validación a mano con `typeof`/`includes` vs esquemas declarativos (Zod/Valibot)

- **Descripción.** `settings.service.ts:39-54` y `user.service.ts:18-29` validan cada campo con `typeof`/`includes`. Si la unión `Goal` o `Difficulty` cambia, hay que recordar tocar dos sitios. Un esquema único (Zod/Valibot/Effect) sirve a la vez para parsear filas de Supabase (`profiles`, `sessions`) y blobs de `localStorage`. Combinado con TYPE-01.
- **Evidencia.** Arch §3.3.
- **Impacto.** ~10 KB extra en bundle (validar con `--stats-json` y budget). Beneficio: tipado E2E y parseo defensivo.
- **Esfuerzo.** Medio · **Prioridad.** P2.

### TYPE-03 — Centralizar magic values (storage keys, regex de email, rutas, day labels) ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** Repetidos a lo largo del repo:
  - Storage keys (`'verteae.user'`, `'verteae.settings'`, `'verteae.progress'`) en cada archivo.
  - Regex de email en `account-link.ts:44`.
  - Límites 10/2000 caracteres del feedback en `feedback.ts:35-39`.
  - Rutas como literales en 12+ sitios (`router.navigate(['/home'])`, `routerLink="/settings/account"`).
  - Día de la semana en `calendar.utils.ts:3-11` (`WEEKDAY_NAMES`), `reminder-preferences-card.ts:6-14` (`DAY_NAMES`, `DAY_LABELS`) y `progress.model.ts:10` (`WEEK_LABELS`) — tres copias de la misma información i18n.
  - TimePicker minute step (5 min) hardcodeado en `time-picker.ts:81-87`.
- **Hecho.** Constantes en `shared/constants/`: `STORAGE_KEYS`, `APP_ROUTES`, `WEEKDAY_NAMES`/`WEEKDAY_LABELS`, `EMAIL_REGEX` + feedback limits, `TIME_PICKER_MINUTE_STEP`. Consumidores actualizados.
- **Evidencia.** Arch §3.5, §3.6, §3.7, Front §3.5.
- **Impacto.** Single Source of Truth ⇒ prepara i18n (I18N-01) y previene typos.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P2~~ cerrado.

### TYPE-04 — `Quote`, `FAQItem`, `GoalOption` inline en componentes

- **Descripción.** `quote-card.ts`, `step-goal.ts`, `step-time-of-day.ts` definen interfaces locales con sus datos mezclados. `Quote` y `FAQItem` son contenido localizable que debería poder testarse o cargarse remotamente.
- **Evidencia.** Front §3.4.
- **Impacto.** Extraer a `shared/data/` (mismo trato que `EXERCISES`) prepara i18n y separación contenido/UI.
- **Esfuerzo.** Bajo · **Prioridad.** P3.

### TYPE-05 — `environment` consultado vía `'siteUrl' in environment` y `typeof`

- **Descripción.** `seo.service.ts:78-89` introspecciona el objeto en runtime. No hay `interface Environment`. Misma debilidad en `ActivatedRouteSnapshot` inferido como `any` en helpers locales de `app.config.ts`.
- **Evidencia.** Arch §7.2, Front §3.2.
- **Impacto.** Tipar la `interface Environment` con campos opcionales explícitos elimina la introspección.
- **Esfuerzo.** Bajo · **Prioridad.** P3.

### TYPE-06 — `currentStep` del onboarding como `number` mágico ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** `onboarding.ts:30` `currentStep = signal<number>(0)`. `onboarding.html:4` compara `>= 1 && <= 3`. Hardcoded "Paso {{currentStep()}} de 3".
- **Hecho.** Unión tipada `OnboardingStep` (`intro` \| `goal` \| `time` \| `reminders` \| `ready`) + helpers en `onboarding.constants.ts`. Progress UI derivada de `ONBOARDING_PROGRESS_STEPS`.
- **Evidencia.** Arch §7.3.
- **Impacto.** Tipar como unión (`'intro'|'goal'|'time'|'reminders'|'ready'`) o array tipado abre/cierra para añadir pasos.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

### STATE-01 — Estado muerto: `Difficulty` se guarda pero nadie la lee ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** `SettingsService.setDifficulty/difficulty` existen, pero `rg difficulty` no localiza lectores en `features/`. Feature inacabada o limpieza pendiente.
- **Hecho.** Eliminado: tipo `Difficulty`, `settings.model.ts`, signal/persistencia/`setDifficulty` en `SettingsService`. Clave `difficulty` en blobs antiguos de `localStorage` se ignora.
- **Evidencia.** Arch §5.3.
- **Impacto.** O se elimina (limpieza) o se completa el producto (variar rutinas/duraciones según dificultad).
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

### STATE-03 — Acceso directo a `window`/`document`/`localStorage` desde servicios

- **Descripción.** `settings.service.ts:22` (`window.matchMedia(...)`), `theme.service.ts:10-46` (`document.documentElement` directo), `push.service.ts:64`. Inyectar `DOCUMENT`, `WINDOW` y un `StorageAdapter` permite testear sin DOM y prepara SSR/prerender.
- **Evidencia.** Arch §6.1.
- **Impacto.** Habilita SEO-01 y mejora testabilidad. Solapa con ARCH-05.
- **Esfuerzo.** Medio · **Prioridad.** P3.

### STATE-04 — Aprovechar `resource()` / `linkedSignal()` para datos remotos

- **Descripción.** El cargado inicial vive en `provideAppInitializer` con `Promise`. No hay flag de `loading`/`error`/`value` accesible para la UI. Angular 19+ ofrece `resource()` para encapsular request asíncrono + signal de estado + cancelación; ideal para `loadProfile` / `loadCompletedDates`. Habilita skeletons (UX-03) sin escribir store manual.
- **Evidencia.** Front §5.3.
- **Impacto.** Direccional / madurez técnica.
- **Esfuerzo.** Medio · **Prioridad.** P3.

### MISC-01 — Errores menores agrupados

| Sub-ítem                                                                                                                                                                                                                                                                                                                                               | Evidencia             | Esfuerzo | Prioridad |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------- | -------- | --------- |
| `Promise.all([…]).catch(...)` en `resetAllUserData` (`supabase.service.ts:268-276`) es **dead code**: las funciones nunca rechazan, resuelven a `{ error }`. Si una falla parcialmente, `signOut` se ejecuta con datos a medio limpiar.                                                                                                                | Arch §8.3             | Bajo     | P2        |
| `PushService.effect` (`push.service.ts`) actualiza la fila en Supabase solo si `permissionState === 'granted'`. ~~Si la suscripción se pierde, la fila queda huérfana y los cambios no se propagan.~~ **Sync de hora/días:** toast con debounce si falla `updatePushSubscriptionSettings` (2026-07-01). Sigue pendiente detectar suscripción huérfana. | Arch §8.4             | Medio    | P2        |
| Bootstrap dispara 1 RTT + 3 RTT incluso para usuarios sin datos. `loadCompletedDates` es **redundante** con `loadSessionDurations` (la fecha viene en cada fila). Además, sin timeout: red muy lenta deja la app en blanco.                                                                                                                            | Arch §8.5, Front §7.4 | Bajo     | P2        |
| `getEstimatedMinutes` se importa en 4 componentes con un `computed` propio cada uno. Pertenece al dominio Routine ⇒ exponer junto al modelo o como método del servicio.                                                                                                                                                                                | Arch §3.4             | Bajo     | P3        |
| Suscripciones sin `takeUntilDestroyed` en `App.constructor()` y `SeoService.constructor()`. En servicios root es teórico, pero la política uniforme protege frente a tests/SSR y refactors. Además, `SeoService` usa RxJS imperativo mientras el resto usa `toSignal` ⇒ unificar.                                                                      | Front §4.1, §4.2      | Bajo     | P3        |
| `routine.service` lanza si `getExercise(id)` no encuentra el id (`exercises.data.ts`). Tipar `ExerciseId` como `keyof typeof EXERCISES_BY_ID` o validar en tests.                                                                                                                                                                                      | Front §12.2           | Bajo     | P3        |
| `console.warn` directo en producción (`push.service.ts`). Centralizar en un logger que respete `environment.production`.                                                                                                                                                                                                                               | Front §12.3           | Bajo     | P3        |
| Posible desincronización de hora si el navegador y el cron del Edge Function divergen (husos fraccionarios).                                                                                                                                                                                                                                           | Arch §8.7             | Medio    | P3        |
| Migración legacy `Array.isArray(data)` en `ProgressService` desde shape v1 a v2 — viva desde hace meses. Considerar fecha de retirada (`@deprecated until vX.Y`).                                                                                                                                                                                      | Front §16.3           | Bajo     | P3        |
| Tipos `SaveSessionData` (`supabase.service.ts`) y `SessionDurationEntry` (`progress.service.ts`) describen lo mismo con nombres distintos. Mover a `shared/models/session.model.ts` (parte de ARCH-02).                                                                                                                                                | Front §16.4           | Bajo     | P3        |
| Toggles de clases con 6+ `[class.xxx]` en `reminder-preferences-card.html` y `toggle.html`. Reemplazar por `[class]="dayBtnClass($index)"` derivado de `computed`.                                                                                                                                                                                     | Front §6.3            | Bajo     | P3        |

---

## 4. Rendimiento

### PERF-01 — Migrar fuentes de TTF a WOFF2 (+ subset Latin) ✅

- **Estado.** Hecho (2026-06-28).
- **Descripción.** `public/fonts/` servía 6 `.ttf` (~286 KB); `styles.css` usaba `format('truetype')`. Sustituidos por 6 `.woff2` con subset Latin (`pyftsubset`, rango Google Fonts latin) → ~71 KB en disco (**−75 %**). `@font-face` en `styles.css` con `format('woff2')` y `unicode-range` Latin; `generate-ngsw-config.mjs` / `ngsw-config.json` cachean `/fonts/*.woff2`. TTF eliminados.
- **Evidencia.** Front §6.1, §11.1.
- **Impacto.** **El cambio con mejor ROI para LCP/CLS.** Mejora directa de Core Web Vitals y menos transferencia.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P0~~ cerrado.

### PERF-02 — `<link rel="preload">` para fuentes críticas ✅

- **Estado.** Hecho (2026-07-01).
- **Descripción.** `index.html` preload de Outfit Regular/SemiBold y Figtree Regular (`/fonts/*.woff2`, `crossorigin`) — pesos 400/600 más usados en display y body.
- **Evidencia.** Front §6.2.
- **Impacto.** Reduce FOUT/CLS de tipografía display, especialmente en `app-page-header` y `headline-lg`.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P1~~ cerrado.

### PERF-03 — `<link rel="preconnect">` al dominio Supabase ✅

- **Estado.** Hecho (2026-07-01).
- **Descripción.** `preconnectSupabase()` en `shared/utils/preconnect-supabase.ts`, invocado desde `main.ts` antes de `bootstrapApplication`. Lee `environment.supabaseUrl` (no hardcodeado en `index.html`) e inserta `<link rel="preconnect">` en el `<head>`. Omite URLs stub/inválidas en local.
- **Evidencia.** Front §11.5.
- **Impacto.** Ahorra varios cientos de ms del primer request (DNS + TLS) en cold start, antes del sign-in anónimo en `provideAppInitializer`.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P1~~ cerrado.

### PERF-04 — Activar `withPreloading(PreloadAllModules)` ✅

- **Estado.** Hecho (2026-07-01).
- **Descripción.** `provideRouter(..., withPreloading(PreloadAllModules))` en `app.config.ts`. Prefetch en idle de todos los chunks `loadComponent` (tabs + deep routes).
- **Evidencia.** Front §11.6.
- **Impacto.** UX inmediata en navegación entre tabs/deep routes.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P1~~ cerrado.

### PERF-05 — Bajar budget de bundle y evaluar split modular de Supabase ✅

- **Descripción.** `angular.json` declara `initial 600 kB warning / 1 MB error`. Para una PWA mobile-first es alto; Angular 21 + Supabase + RxJS suele caber en 300–400 kB. `@supabase/supabase-js` incluye Realtime y Storage aunque solo se usen Auth + Postgres ⇒ evaluar build modular (`@supabase/auth-js`, `@supabase/postgrest-js`).
- **Evidencia.** Front §11.2.
- **Impacto.** Vigilancia en cada PR + reducción real si el split es viable.
- **Esfuerzo.** Bajo (budget) / Medio (split) · **Prioridad.** ~~P2~~ cerrado.
- **Resolución (2026-07-02).** Budget `450 kB` / `500 kB`. Reemplazado `@supabase/supabase-js` por `createSupabaseLiteClient()` (`auth-js` + `postgrest-js`). Bundle inicial: **541 → 447 kB** (−94 kB).

### PERF-06 — View transition del tema dura 2.4 s (bloquea interacción)

- **Descripción.** `animations.css` declara `--vt-duration: 2.4s` para el _S-curve sweep_ de dark mode. Bloquea la interacción casi 2 s durante el toggle; molesta si el usuario lo activa varias veces. INP se penaliza solo durante el toggle.
- **Evidencia.** Front §11.7.
- **Impacto.** UX. Considerar ~700 ms y/o respetar `prefers-reduced-motion`.
- **Esfuerzo.** Bajo · **Prioridad.** P3.

### PERF-07 — `NgOptimizedImage` para imágenes futuras de ejercicios

- **Descripción.** Hoy no aplica (solo SVG inline), pero `exercise.model.ts` ya declara `imageUrl?`. Si se añaden ilustraciones, `<img ngSrc>` con `width`/`height`/`priority` es imprescindible para evitar CLS.
- **Evidencia.** Front §11.3.
- **Impacto.** Direccional / futuro.
- **Esfuerzo.** Bajo · **Prioridad.** P3.

---

## 5. Seguridad

### SEC-01 — Cabeceras de seguridad ausentes en `vercel.json` (CSP, Permissions-Policy, etc.) ✅

- **Estado.** Hecho (2026-07-04). Desplegado en producción; Lighthouse Best Practices **100** (mobile).
- **Descripción implementada.**
  - `vercel.json`: regla global `/(.*)` con `Content-Security-Policy` (enforce), `Strict-Transport-Security` (`max-age=31536000; includeSubDomains`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (APIs no usadas bloqueadas), `X-Frame-Options: DENY`. Reglas `Cache-Control` PWA sin cambios.
  - CSP: `script-src 'self' blob:`; `style-src 'self' 'unsafe-inline'`; `connect-src` con Supabase (`https://*.supabase.co`) y push (FCM, Mozilla, Apple); `frame-ancestors 'none'`.
  - JSON-LD: solo `SeoService` (`blob:` URLs, sin scripts inline; sin `webapp.schema.json` estático — ver SEO-04).
  - Build: `inlineCritical: false` en `angular.json` (elimina `<link onload="…">` de Beasties incompatible con CSP estricta en scripts).
- **Evidencia original.** Arch §6.8, Front §15.1.
- **Esfuerzo.** Bajo–Medio · **Prioridad.** ~~P1~~.

### SEC-02 — `VAPID_PUBLIC_KEY`: procedimiento de rotación sin documentar

- **Descripción.** La clave pública en cliente es correcta (por definición pública); el _gap_ es procedimental: no hay procedimiento documentado de rotación si se compromete la pareja.
- **Evidencia.** Arch §9.5.
- **Impacto.** Bajo / informativo. Documentar en `AGENTS.md` (sección Push).
- **Esfuerzo.** Bajo · **Prioridad.** P3.

> _Notas de seguridad informativas (no acción)_: la `anon key` de Supabase visible en cliente es el modelo correcto (RLS hace la guardia); el `redirectTo` construido con `window.location.origin` está bien siempre que `*.vercel.app` esté en la whitelist (Arch §15.3-15.4). Conviene añadir un checklist en PR para tablas nuevas que exija políticas RLS antes de aparecer en código cliente.

---

## 6. UX/UI

### UX-01 — Servicio global de notificaciones (toast/snackbar) + `ErrorHandler` ✅

- **Estado.** Hecho (2026-07-01). Versión **1.1.0**.
- **Descripción implementada.**
  - `NotificationService` + `ToastHost` en raíz (`success` / `error` / `info`, `supabaseError()`).
  - `GlobalErrorHandler` + toasts en bootstrap.
  - Errores Supabase mapeados a es-ES (`supabase-error.utils.ts`, códigos Auth/PostgREST).
  - Cobertura: perfil, cuenta, feedback, sesión, push, onboarding, sign out, delete (orden cloud→local).
  - Usuarios anónimos: eliminar datos locales.
  - Push: toast al activar + debounce en fallo de sync de hora/días.
- **Pendiente / fuera de alcance de UX-01.**
  - ~~Banner PWA en `VERSION_READY` → **ARCH-04** / **UX-02**.~~ ✅
  - Cola offline / retry automático de sesiones.
  - Telemetría (Sentry / PostHog).
- **Evidencia.** Arch §5.2, Front §12.1, §13.3.
- **Esfuerzo.** ~~Medio~~ · **Prioridad.** ~~P0~~ cerrado.

### UX-02 — Banner "Hay una nueva versión" en vez de `reload()` automático ✅

- **Estado.** Cerrado (2026-07-03) — cubierto en **ARCH-04**.

### UX-03 — Estados de carga (skeletons) y estados vacíos diferenciados

- **Descripción.** (a) El initializer espera la promesa pero la primera vista llega sin indicador; `loadProfile` de 1 s provoca micro-FOUT del saludo ("Buenos días" → "Buenos días, X"). (b) Un usuario nuevo sin sesiones ve `0 min esta semana` sin mensaje empático ni CTA contextual ("Aún no has completado ninguna rutina, ¡empieza hoy!").
- **Evidencia.** Front §13.1, §13.2.
- **Impacto.** Skeletons en `HomeRoutineCard`, `HomeWeekInsight`, contadores (con `aria-busy="true"` + `aria-live`), y empty states aumentan la retención del usuario nuevo.
- **Esfuerzo.** Medio · **Prioridad.** P2.

### UX-04 — Manejo de `SwUpdate.unrecoverable` ✅

- **Estado.** Cerrado (2026-07-03).
- **Descripción.** No se suscribía a `SwUpdate.unrecoverable`. Si el SW entraba en estado roto, el usuario no se enteraba.
- **Hecho.** `UpdateService` suscribe `unrecoverable`; `<app-update-sheet>` muestra sheet modal con copy de error y botón **Recargar**.
- **Evidencia.** Front §17.2.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

### UX-05 — Toggle "Cambiar rutina" no se ve como link interactivo ✅

- **Estado.** Cerrado (2026-07-04).
- **Descripción.** `routine-card.html` usaba un enlace secundario con texto + chevron en `text-muted-fg`, sin subrayado ni señal clara de interactividad frente a la CTA "Comenzar rutina".
- **Hecho.** Enlace con `text-primary`, `hover:underline` y `focus-visible:underline` (más el focus ring global); padding vertical ampliado para mejor área táctil.
- **Evidencia.** Front §13.5.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

### UX-06 — Vista previa de rutina antes de iniciarla (decisión de producto)

- **Descripción.** Flujo `Routine` (lista) → `routine/session` (que ya arranca cronómetro). No hay pantalla intermedia de "preview" de ejercicios.
- **Evidencia.** Front §13.4.
- **Impacto.** Conversión "ver → empezar". Decisión de producto.
- **Esfuerzo.** Medio · **Prioridad.** P3.

---

## 7. Accesibilidad

### A11Y-01 — Skip link "Saltar al contenido" + focus management post-navegación ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** `app.html` declara `<main id="main-content">` pero (a) no hay `<a class="skip-link" href="#main-content">`, (b) `<main>` no tiene `tabindex="-1"` para foco programático, (c) tras `NavigationEnd` el foco no se mueve al `<h1>`/`<main>` (queda donde estaba, típicamente en un botón ya desmontado). El usuario de teclado debe atravesar la nav bar (4 tabs) cada vez. Falla criterio WCAG 2.4.1 (Bypass blocks) y patrón APG para SPA.
- **Hecho.** Skip link "Saltar al contenido" (primer foco; `sr-only` → visible al focus). `<main id="main-content" tabindex="-1">`. Tras cada `NavigationEnd` (salvo la carga inicial) se enfoca el primer `h1` o, si no hay, `<main>` vía `afterNextRender`.
- **Evidencia.** Front §9.1, §9.3, §9.4.
- **Impacto.** **Pieza mínima de a11y para AA.** Trivial.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P1~~ cerrado.

### A11Y-02 — Estados que solo se distinguen por color (calendarios + rutina recomendada) ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** `routine-tile.html` resalta la rutina recomendada solo con `border-primary` + `text-primary` (más `aria-current="true"`). En calendarios, "completado vs pendiente" es solo color. WCAG 1.4.1 (Use of color) prohíbe transmitir información solo por color.
- **Hecho.** Etiqueta visible **Recomendada** en `routine-tile` (y Home). Calendarios: sin icono extra; el estado ya va en `aria-label` (`getCalendarDayAriaLabel`: «completado», «pendiente», etc.) + círculo relleno vs número solo (forma, no solo color).
- **Evidencia.** Front §9.2.
- **Impacto.** Añadir etiqueta ("Recomendada") o icono check da dual coding visual/textual.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P1~~ cerrado.

### A11Y-03 — Política uniforme `aria-hidden="true"` en SVGs decorativos ✅

- **Estado.** Cerrado (2026-07-03).
- **Descripción.** El SVG del logo de Google en `account-link.html` no lleva `aria-hidden`. El SVG decorativo de `routine-tile.html` tampoco. `session.html:30` tampoco. Algunos sí. Lectores de pantalla los anuncian como "gráfico" (WCAG 1.1.1).
- **Hecho.** `aria-hidden="true"` en todos los SVG inline decorativos de `src/**/*.html` (16 plantillas tocadas; 0 SVG sin el atributo). Política: icono junto a texto visible → `aria-hidden` en el SVG; botón/enlace solo icono → `aria-label` en el control + `aria-hidden` en el SVG. Sin componente `<app-icon>` (convención AGENTS.md).
- **Evidencia.** Arch §10.1, Front §9.5.
- **Impacto.** Pequeño pero consistente. Idealmente parte de un componente Icon con `aria-hidden` por defecto.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P1~~ cerrado.

### A11Y-04 — Inicializar `reduceAnimations` con `prefers-reduced-motion` + media query CSS global ✅

- **Estado.** Cerrado (2026-07-03).
- **Descripción.** (a) `styles.css:142-149` solo gestiona `:focus-visible`. No respeta `prefers-reduced-motion: reduce` a nivel CSS global (solo el flag interno `reduce-animations`). (b) `SettingsService.reduceAnimations` no se inicializa con la preferencia del SO (a diferencia de `darkMode`). Si el SO marca reduce-motion pero el usuario no marcó el toggle, la app sigue mostrándolo en "off", lo que confunde.
- **Hecho.** `SettingsService` inicializa `reduceAnimations` con `prefersReducedMotion()` (misma semántica que `darkMode` + localStorage). Util compartido `media-preference.utils.ts` (`prefersDarkMode`, `prefersReducedMotion`, `shouldReduceMotion`). `@media (prefers-reduced-motion: reduce)` reforzado en `animations.css` (`animation-iteration-count`, `scroll-behavior: auto`). View transitions y dark-mode sweep consultan OS + toggle vía `shouldReduceMotion()` / `prefersReducedMotion()`. Comentario de referencia en `styles.css`.
- **Evidencia.** Arch §10.2, Front §6.4.
- **Impacto.** Coherencia con SO + WCAG 2.3.3 (Animation from Interactions).
- **Esfuerzo.** Bajo · **Prioridad.** ~~P2~~ cerrado.

### A11Y-05 — `role="grid"` en calendar sin patrón APG completo

- **Descripción.** `month-calendar.html` usa `<div role="grid">` con `role="gridcell"` para algo no navegable (read-only). Falta `aria-rowcount`/`aria-colcount` y navegación por flechas. Para lectura, `role="table"` (o estructura `<table>` semántica) es más correcto.
- **Evidencia.** Front §9.8.
- **Impacto.** Coherencia ARIA.
- **Esfuerzo.** Bajo (si solo se cambia role) / Medio (navegable APG completo) · **Prioridad.** P2.

### A11Y-06 — Verificar contraste de tokens (especialmente `muted-fg`)

- **Descripción.** `--color-muted-fg: #5f6b5d` sobre `--color-card: #fcfaf3` (claro) y `#909e8d` sobre `#2a2f29` (oscuro) son visualmente correctos pero conviene auditar con Lighthouse / axe / APCA, especialmente para `text-body-sm text-muted-fg` a 13 px.
- **Evidencia.** Front §9.10.
- **Impacto.** WCAG 1.4.3 (Contrast Minimum) / 1.4.11 (Non-text Contrast).
- **Esfuerzo.** Bajo (audit) · **Prioridad.** P2.

### A11Y-07 — `aria-labelledby` / `aria-describedby` en modales ✅

- **Descripción.** `time-picker.html` tiene `aria-labelledby="time-picker-title"` (bien). `instructions-sheet` no documenta `aria-labelledby`/`aria-describedby` claros. Parte del refactor de FE-05.
- **Hecho.** `instructions-sheet` con `aria-labelledby="instructions-title"` y `aria-describedby="instructions-meta"`; cerrado junto a FE-05.
- **Evidencia.** Front §9.7.
- **Impacto.** Pequeño.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

> _Notas a11y informativas_: `<details name="faq">` y `interpolate-size: allow-keywords` requieren Chrome 129+/Safari 18.2+; el fallback es ausencia de animación, sin romper la interacción. Etiqueta `X` para Miércoles está bien gestionada con `aria-label` completo.

---

## 8. SEO

### SEO-01 — Reevaluar `noindex` masivo y considerar SSR/prerender de landing/onboarding

- **Descripción.** `seo.constants.ts` marca **todas** las rutas excepto `/onboarding` como `noindex, nofollow`. La raíz `/` redirige a `/home` (noindex) o `/onboarding` (index). Sin SSR, crawlers que no ejecutan JS (Bingbot parcial, redes sociales) no ven nada útil. Si el objetivo es captar tráfico desde Google ("app postura España"), conviene prerender al menos `/onboarding` + una landing pública con copy SEO, OG image, breadcrumbs, FAQ con schema.
- **Evidencia.** Arch §10.3, Front §10.1.
- **Impacto.** Alto **si** el SEO es prioridad de negocio. Bajo si el crecimiento es vía marketing directo.
- **Esfuerzo.** Alto · **Prioridad.** P3 (contextual / depende de negocio).

### SEO-02 — Wildcard `**` redirige a `/home` en vez de una página 404 dedicada

- **Descripción.** `app.routes.ts:45`: `{ path: '**', redirectTo: 'home' }`. Google trata cualquier URL inválida como soft-404 y Search Console alerta; el usuario que comparte un enlace roto llega a "Inicio" sin saber qué pasó.
- **Evidencia.** Front §7.1.
- **Impacto.** Indexación correcta + UX en deep links rotos.
- **Esfuerzo.** Bajo · **Prioridad.** P2.

### SEO-03 — Generar `og-image.png` 1200×630 con branding ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** `og:image` apunta hoy a `/android-chrome-512x512.png` (15 KB, cuadrada). Las recomendaciones OG/Twitter son 1200×630 (1.91:1). Previews en X/Telegram/Slack salen recortadas.
- **Hecho.** `public/og-image.png` 1200×630 (logo + “Verteae” + claim) generado en `scripts/generate-icons.mjs`. `SEO_OG_IMAGE_PATH` / width / height; meta `og:image` + `twitter:image` en `index.html` y `SeoService`.
- **Evidencia.** Front §10.3.
- **Impacto.** CTR al compartir; importa si se promociona la app en redes.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P2~~ cerrado.

### SEO-04 — Eliminar JSON-LD duplicado (estático en `index.html` + dinámico en `SeoService`) ✅

- **Estado.** Cerrado (2026-07-17).
- **Descripción.** `index.html:47-64` incluye un `WebApplication` schema; `SeoService.updateStructuredData` crea otro con `id="verteae-structured-data"`. Dos scripts JSON-LD en producción ⇒ ruido. Dejar solo el dinámico (o solo el estático) y validar con Rich Results Test.
- **Hecho.** Solo dinámico: eliminado el `<script>` de `index.html` y `public/webapp.schema.json`. `SeoService` crea/actualiza el único JSON-LD (`id="verteae-structured-data"`, `blob:` para CSP).
- **Evidencia.** Front §10.2.
- **Impacto.** Limpieza SEO técnico.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

### SEO-05 — `theme-color` con `media="(prefers-color-scheme: dark)"` ✅

- **Estado.** Cerrado (2026-07-03).
- **Descripción.** Falta `<meta name="theme-color">` por esquema de color (claro/oscuro) para que la barra de estado sea coherente con dark mode.
- **Hecho.** Dos `<meta name="theme-color">` en `index.html` con `media` claro/oscuro (`#f8f5ee` / `#1a1f1a`, `--color-neutral`). `ThemeService` sincroniza todos los `theme-color` al togglear modo oscuro in-app. Constantes en `theme-colors.constants.ts`.
- **Evidencia.** Front §10.4.
- **Impacto.** Acabado PWA.
- **Esfuerzo.** Bajo · **Prioridad.** ~~P3~~ cerrado.

---

## 9. Supabase / Backend

### BACK-01 — Generar tipos `Database` con Supabase CLI

- **Descripción.** `createClient(...)` sin generic `Database`. Cada `.from('sessions')` devuelve `any`. La CLI puede generar tipos (`supabase gen types typescript`) ⇒ tipado E2E desde la columna SQL hasta el `signal`, capturando renombrados en compilación.
- **Evidencia.** Arch §9.1.
- **Impacto.** Combina con TYPE-01 (`as ProfileData`) para eliminar casts. Alto valor por esfuerzo bajo.
- **Esfuerzo.** Bajo · **Prioridad.** P1.

### BACK-02 — Indexar `sessions` por `user_id`/`date` y aplicar patrón RLS `(select auth.uid())` a todas las tablas

- **Descripción.** Las migraciones de `push_subscriptions` añaden el patrón `(select auth.uid())` y `unique (user_id, endpoint)`, pero `sessions`, `profiles` y `suggestions` no aparecen en migraciones del repo ⇒ pueden existir sin la optimización del linter (regla `0003_auth_rls_initplan`) y/o sin índice en `(user_id, date)`. `loadCompletedDates` / `loadSessionDurations` consultan por `user_id`.
- **Evidencia.** Arch §9.3, §9.4.
- **Impacto.** Importante cuando crezca el dataset. Hacer `supabase db pull` para tener todo el esquema en VCS y revisar políticas.
- **Esfuerzo.** Bajo · **Prioridad.** P2.

---

## 10. Resumen ejecutivo

### 10.1 Top 10 problemas más importantes del sistema

Ordenados combinando **impacto en el usuario** + **riesgo técnico** + **quick wins primero** (solo ítems abiertos):

| #   | Ítem                                                                                            | Categoría       | Esfuerzo   | Prioridad | Por qué                                                       |
| --- | ----------------------------------------------------------------------------------------------- | --------------- | ---------- | --------- | ------------------------------------------------------------- |
| 1   | **INFRA-03** — Resucitar tests (spec roto, ampliar cobertura, activar CI)                       | Infraestructura | Medio      | P0        | `app.spec.ts` roto; sin red de seguridad en CI.               |
| 2   | ~~**SEC-01** — Cabeceras de seguridad (CSP, etc.) en `vercel.json`~~ ✅                         | Seguridad       | Bajo–Medio | ~~P1~~    | Postura de seguridad y Lighthouse, coste runtime cero.        |
| 3   | **ARCH-02** — Romper `SupabaseService` en repositorios                                          | Arquitectura    | Medio      | P1        | Habilita testing, observabilidad y tipado generado (BACK-01). |
| 4   | ~~**A11Y-01** — Skip link + `tabindex="-1"` en `<main>` + focus management post-navegación~~ ✅ | Accesibilidad   | Bajo       | ~~P1~~    | Falla WCAG 2.4.1; trivial de aplicar.                         |
| 5   | ~~**ARCH-04** — Banner de update SW en vez de `reload()` automático~~ ✅                        | Arquitectura    | Bajo       | ~~P1~~    | Evita perder input in-flight al desplegar.                    |
| 6   | **BACK-01** — Generar tipos `Database` con Supabase CLI                                         | Backend         | Bajo       | P1        | Tipado E2E; elimina casts `as ProfileData`.                   |
| 7   | ~~**FE-09** — Reactive Forms o Signal Forms en inputs~~ ✅                                      | Frontend        | Medio      | ~~P1~~    | Validación, ARIA y submit nativo en formularios.              |
| 8   | ~~**FE-07** — `OnPush` por defecto~~ ✅ (zoneless tras FE-08)                                   | Frontend        | Medio      | ~~P1~~    | OnPush universal; zoneless pendiente tras timers.             |
| 9   | ~~**A11Y-02** — Estados que solo se distinguen por color~~ ✅                                   | Accesibilidad   | Bajo       | ~~P1~~    | WCAG 1.4.1; calendarios y rutina recomendada.                 |

### 10.2 Quick wins (alto impacto, bajo esfuerzo)

Ejecutar antes de cualquier refactor estructural:

- ~~**A11Y-01** — Skip link + focus management.~~ ✅
- ~~**A11Y-03** — `aria-hidden="true"` uniforme en SVGs decorativos.~~ ✅
- ~~**A11Y-04** — Inicializar `reduceAnimations` con `prefers-reduced-motion`.~~ ✅
- ~~**ARCH-04** — Banner de update SW en vez de `reload()` automático.~~ ✅
- **INFRA-03 (parcial)** — Arreglar `app.spec.ts` (mock `matchMedia`), añadir tests a `calendar.utils` / `exercise.utils` / `progress.service`; luego activar `npm test` en `ci.yml`.
- **FE-06** — `TimeService.now` compartido y actualizado por minuto.
- ~~**FE-03** — `SettingsLinkRow` para filas con chevron en ajustes.~~ ✅
- ~~**FE-09** — Signal Forms en `account-link`, `feedback` y `settings/profile`.~~ ✅
- **SEO-02** — Página 404 dedicada en vez de redirect.
- ~~**SEO-03** — `og-image.png` 1200×630.~~ ✅
- ~~**SEO-04** — JSON-LD solo dinámico.~~ ✅
- ~~**TYPE-03** — Centralizar storage keys, rutas, regex de email y day labels.~~ ✅

### 10.3 Deuda técnica estructural (importante a medio plazo, no urgente)

Inversiones grandes que cambian la trayectoria del proyecto:

1. **ARCH-02 — Romper `SupabaseService` en repositorios por agregado** (`AuthService`, `ProfileRepository`, `SessionRepository`, `SuggestionsService`, `PushSubscriptionRepository`). Habilita testing, observabilidad por dominio y la sustitución futura del backend.
2. **ARCH-03 + ARCH-05 — Capa Repository + `persistentSignal`** con política _write-through_ / cola offline. Elimina la duplicación de los 3 servicios persistidos y abre la puerta a comportamiento offline real.
3. ~~**FE-09 — Adoptar Signal Forms (Angular 21)**~~ ✅ en `account-link`, `feedback` y `settings/profile` (`form` + `FormField` + validadores + submit nativo).
4. ~~**FE-07 — OnPush universal**~~ ✅; **zoneless** pendiente tras FE-08 + uso de `resource()` / `linkedSignal` (STATE-04) para estado remoto.
5. **Sistema de componentes presentacionales reutilizables**: ~~`<app-calendar-day>` (FE-04)~~ ✅, ~~`<app-button>` con projection (FE-02)~~, ~~`[appDialog]` (FE-05)~~ ✅, ~~`<app-settings-link-row>` (FE-03)~~. (`<app-nav-tab>` cerrado en FE-01.)
6. **TYPE-01 + TYPE-02 + BACK-01 — Tipado E2E**: tipos `Database` generados por CLI + validación runtime con Zod/Valibot (o equivalente) en payloads de Supabase y blobs de `localStorage`.
7. **ARCH-09 + ARCH-10 — Capa de dominio explícita y reorganización de `shared/` por contexto**. Solo si el roadmap contempla multi-tenant / social / equipo.
8. **SEO-01 — SSR / prerender de landing + `/onboarding`** con `@angular/ssr`. Solo si captar tráfico desde Google es prioridad de negocio.
9. **I18N — `@angular/localize` desde ahora** aunque solo se compile `es-ES`, junto con la extracción de contenido (FAQ, citas, descripciones) a archivos de datos (TYPE-04). Evita refactor masivo cuando llegue EN/PT-BR.

> **Conflictos a tener en cuenta**
>
> - **Zoneless + OnPush** en paralelo pueden enmascarar bugs si algún `setInterval` (`exercise-timer`) no notifica una signal. Orden recomendado: 1) FE-08 (timers drift-free), 2) OnPush en componentes nuevos, 3) zoneless al final.
> - **Capa de dominio explícita (ARCH-09)** vs. mantener simplicidad de MVP: postergarla es válido si el alcance se queda en PWA personal.
> - **Validación con Zod/Valibot (TYPE-02)** añade ~10 KB al bundle. Validar con `ng build --stats-json` frente al budget en `angular.json`.
> - **SEO-01 (SSR)** y **I18N** son inversiones grandes que **dependen del negocio**; no son deuda obligatoria.
