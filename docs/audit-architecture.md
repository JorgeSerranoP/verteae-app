# Auditoría técnica — Verteae (app-correccion-postural)

Audit realizada sobre el repositorio Angular 21 + Supabase, sin proponer código ni refactors. Las observaciones se sustentan en evidencias concretas (`fichero:línea`) y se contrastan con la documentación oficial de Angular, Angular Style Guide, principios SOLID/Clean Architecture, recomendaciones de Supabase y de web.dev / OWASP.

> **Nota sobre prioridad y esfuerzo.** Las recomendaciones están ordenadas, dentro de cada categoría, de mayor a menor impacto. Al final del documento encontrarás un ranking transversal de las 10 mejoras con mayor retorno.

---

## 1. Arquitectura y separación de responsabilidades

### 1.1 `SupabaseService` es una _god class_ que mezcla auth, perfil, sesiones, sugerencias y push

- **Descripción.** El servicio (`src/app/shared/services/supabase.service.ts`, 289 líneas) expone Auth (`signInAnonymously`, `linkWithGoogle`, `linkWithMagicLink`, `signOut`), perfil (`loadProfile`, `saveProfile`, `resetProfile`), sesiones (`saveSession`, `loadCompletedDates`, `loadSessionDurations`, `deleteAllSessions`), sugerencias (`submitSuggestion`) y push (`savePushSubscription`, `updatePushSubscriptionSettings`, `deletePushSubscriptions`). Cinco contextos de dominio dentro de la misma clase.
- **Por qué merece la pena.** Viola SRP de SOLID y dificulta el principio de inversión de dependencias: cualquier consumidor depende de **todo** Supabase aunque solo necesite leer una sesión. Hace imposible mockear por dominio en tests y bloquea la futura sustitución del backend (capa anti-corrupción ausente).
- **Beneficios.** Tests más finos, menor superficie de cambio por feature, posibilidad de seguir un patrón Repository por agregado (`SessionRepository`, `ProfileRepository`, `PushRepository`, `AuthService`).
- **Inconvenientes.** Más ficheros y plumbing inicial; obliga a alinear el bootstrap (`app.config.ts`).
- **Esfuerzo:** Medio · **Impacto:** Importante.

### 1.2 No existe una capa de dominio diferenciada de la infraestructura

- **Descripción.** Todo vive bajo `src/app/shared/{models,services,data,utils}`. No se distingue entre entidades de dominio (Routine, Exercise, UserProfile, Progress), casos de uso (CompleteSession, RecommendRoutine) e infraestructura (Supabase, localStorage, ServiceWorker).
- **Por qué merece la pena.** Clean Architecture / DDD recomiendan invertir las dependencias hacia el dominio. Hoy, `RoutineService` y `UserService` (lógica de negocio) son indistinguibles de `SupabaseService` y `PushService` (infraestructura). Esto debilita la testabilidad y crea acoplamientos sutiles (p. ej. el dominio depende del cliente HTTP).
- **Estructura razonable a futuro:** `src/app/core/` (infra cross-cutting), `src/app/domain/` (modelos y casos de uso), `src/app/features/` (UI). Es una recomendación **contextual**: en un MVP unipersonal es legítimo postergarla, pero documentarlo evita que crezca mal.
- **Esfuerzo:** Alto · **Impacto:** Alto.

### 1.3 Persistencia duplicada (localStorage + Supabase) sin abstracción de Repository

- **Descripción.** `UserService`, `SettingsService` y `ProgressService` se sincronizan a `localStorage` por su cuenta vía `effect()`. En paralelo, `Onboarding`, `RoutineSession` y `PushService` escriben a Supabase. El bootstrap fusiona nube → local (`app.config.ts:32-45`) pero las escrituras posteriores son independientes.
- **Por qué merece la pena.** Es la principal fuente de **inconsistencias silenciosas**: si la llamada a Supabase falla, el usuario no se entera; si dos pestañas escriben distinto, gana la última en cerrar. Una abstracción `Repository<T>` con estrategia "write-through" / cola offline daría una sola política y permitiría reintentos.
- **Beneficios.** Menos código duplicado (ver §3.1), comportamiento offline real, recuperación tras errores transitorios.
- **Inconvenientes.** Diseño no trivial; añade complejidad si la app sigue siendo simple.
- **Esfuerzo:** Alto · **Impacto:** Alto.

### 1.4 Operaciones críticas son _fire-and-forget_ y silencian errores

- **Evidencias.**
  - `onboarding.ts:78` → `this.supabase.saveProfile({...})` sin `await`, sin `.catch`, navega inmediatamente a `/home`.
  - `session.ts:41-45` → `this.supabase.saveSession({...})` igualmente sin esperar.
  - `app.config.ts:46` → `.catch(() => undefined)` engulle cualquier fallo de bootstrap (auth caído, perfil corrupto…).
  - `settings.service.ts:55` y `user.service.ts:29` → `catch {}` vacío al leer `localStorage`.
- **Por qué merece la pena.** Pérdida silenciosa de datos del usuario, depuración casi imposible en producción.
- **Beneficios.** Telemetría real (Sentry/console), feedback al usuario, robustez.
- **Esfuerzo:** Bajo · **Impacto:** Alto.

### 1.5 Bug: el `name` del usuario nunca se persiste en Supabase

- **Evidencia.** `setName` (`user.service.ts:54`) solo actualiza la señal local. Únicamente se llama a `saveProfile` en `Onboarding.confirm()` y se envía `{goal, onboarding_completed}` (`onboarding.ts:78`), sin `name`. El campo `name` en la tabla `profiles` se queda siempre `null` para usuarios que rellenen el nombre desde Ajustes.
- **Por qué merece la pena.** Bug real, sin necesidad de hipótesis. Refuerza el caso para introducir un Repository (§1.3).
- **Esfuerzo:** Bajo · **Impacto:** Alto.

### 1.6 `SwUpdate` recarga la página sin avisar al usuario

- **Evidencia.** `app.ts:39-41` hace `window.location.reload()` directo al emitir `VERSION_READY`. AGENTS.md afirma que "prompts on VERSION_READY", pero el código no pregunta.
- **Por qué merece la pena.** Anti-patrón listado en la documentación oficial de Angular Service Worker. Pérdida de estado in-flight (formulario de feedback, sesión iniciada).
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 1.7 `linkWithMagicLink` no es un _magic link_

- **Evidencia.** `supabase.service.ts:83-86` usa `auth.updateUser({ email })`, que dispara el flujo de **cambio de email** de Supabase, no un sign-in OTP. Para vincular cuenta anónima la opción documentada moderna es `signInWithOtp` con `shouldCreateUser: false` o `updateUser` con el flujo correspondiente, dependiendo del template configurado en el dashboard.
- **Por qué merece la pena.** UX engañosa (la UI lo llama "Enlace mágico") y posible fricción al verificar.
- **Esfuerzo:** Bajo · **Impacto:** Medio (contextual: hay que validar el flujo deseado).

### 1.8 Sign-in anónimo en cada arranque, incluso para visitantes

- **Evidencia.** `app.config.ts:32-33` ejecuta `signInAnonymously()` en `provideAppInitializer`. Aunque `supabase.service.ts:61-65` reusa la sesión si ya existe, el primer hit siempre crea un usuario.
- **Por qué merece la pena.** Cada visitante consume MAU y deja una fila en `auth.users`. En proyecto con plan Free el coste es 0 pero el ruido crece. Conviene diferir hasta que haya una acción persistente real.
- **Esfuerzo:** Medio · **Impacto:** Medio (importancia depende del crecimiento esperado).

---

## 2. Organización de carpetas y convenciones

### 2.1 `shared/` agrupa por tipo, no por dominio

- **Descripción.** `shared/models`, `shared/services`, `shared/data`, `shared/utils`, `shared/components`. La Angular Style Guide moderna y la guía de "Folders by Feature" recomiendan agrupar por contexto (`core/auth`, `core/storage`, `domain/routine`, `domain/progress`…), reservando `shared/` solo para piezas verdaderamente reutilizables entre features.
- **Por qué merece la pena.** A medida que el dominio crezca (más features tipo "challenges", "social"), `shared/services/` se convierte en cajón de sastre. Buscar "todo lo que toca la rutina" hoy implica revisar 5 carpetas.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 2.2 Nombres de clase colisionan con modelos

- **Evidencias.** `features/routine/routine.ts` define `class Routine` que choca con `models/routine.model.ts → interface Routine`. Se resuelve con `import { Routine as RoutineModel }` (`routine.ts:4`). Misma situación en `features/settings/components/routine/routine.ts`.
- **Por qué merece la pena.** Naming inconsistente, alias forzados y mayor coste cognitivo. La Style Guide sugiere `RoutinePage` / `RoutineListPage` / `SettingsRoutineCard` y similares.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 2.3 Inconsistencia: el feature _settings_ mezcla `components/` con páginas profundas a la raíz

- **Evidencia.** `account-link/`, `faq/`, `feedback/`, etc. cuelgan al mismo nivel que `components/` (`settings/`). AGENTS.md justifica la convención, pero conviene formalizar la diferencia con un sufijo (`-page`/`-section`) o subcarpeta `pages/` para evitar futuras confusiones.
- **Esfuerzo:** Bajo · **Impacto:** Bajo–Medio.

### 2.4 Definición de tabs duplicada entre `app.routes.ts` y `nav-bar.html`

- **Evidencia.** `nav-bar.html` repite 4 veces casi idéntico el bloque `routerLink="/home" … /routine … /history … /settings`. `app.routes.ts:48-55` deriva `TAB_PATHS` de las rutas, pero el HTML no lo usa.
- **Por qué merece la pena.** Añadir/quitar un tab obliga a tocar dos sitios sin garantía estática de coherencia. DRY + Single Source of Truth.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

---

## 3. Calidad de servicios y código repetido

### 3.1 Tres servicios reimplementan el mismo patrón "signal + localStorage + validación manual"

- **Evidencias.** `user.service.ts`, `settings.service.ts`, `progress.service.ts` repiten:
  1. Lectura inicial con `JSON.parse` envuelta en `try/catch {}`.
  2. Validación a mano con `typeof` y `Array.isArray`.
  3. `effect()` que reescribe el blob completo en cada cambio.
- **Por qué merece la pena.** ~80 líneas redundantes. Una abstracción `persistentSignal(key, schema, defaults)` (o un `StorageAdapter` inyectable) elimina la duplicación, simplifica tests y abre la puerta a SSR (ver §6.1).
- **Esfuerzo:** Bajo · **Impacto:** Alto.

### 3.2 `RoutineDataService` solo envuelve un `import` constante

- **Evidencia.** `routine-data.service.ts` entero:
  ```startLine:endLine:src/app/shared/services/routine-data.service.ts
  @Injectable({ providedIn: 'root' })
  export class RoutineDataService {
    getRoutines(): Routine[] {
      return ROUTINES;
    }
  }
  ```
- **Por qué merece la pena.** Indirección sin valor (no carga remoto, no aplica filtros, no inyecta nada). O bien se elimina, o bien se aprovecha para devolver un `Observable`/`signal` filtrado por dificultad/objetivo, que es lo único que justificaría un servicio.
- **Esfuerzo:** Bajo · **Impacto:** Bajo (limpieza).

### 3.3 Validación de datos a mano vs. esquemas declarativos

- **Evidencia.** `settings.service.ts:39-54` valida cada campo con `typeof`/`includes`. `user.service.ts:18-29` igual. Si la unión `Goal` o `Difficulty` cambia, hay que recordar tocar dos sitios.
- **Por qué merece la pena.** Un esquema (Zod / Valibot / Effect) actúa como única fuente y reutilizable para mapear filas de Supabase (`profiles`, `sessions`) y blobs de `localStorage`.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 3.4 `getEstimatedMinutes` se invoca en cuatro componentes

- **Evidencia.** Importado en `routine.ts`, `routine-tile.ts`, `routine-card.ts`, `session.ts`. Cada uno crea un `computed` propio.
- **Por qué merece la pena.** Cálculo determinista y barato pero pertenece al dominio Routine. Conviene exponerlo como `computedEstimatedMinutes(routine)` colocado junto al modelo, o como `RoutineService.estimatedMinutes(routine)`.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 3.5 Días de la semana y etiquetas duplicadas

- **Evidencias.**
  - `calendar.utils.ts:3-11` define `WEEKDAY_NAMES`.
  - `reminder-preferences-card.ts:6-14` redefine `DAY_NAMES` y `DAY_LABELS`.
  - `progress.model.ts:10` exporta `WEEK_LABELS`.
- **Por qué merece la pena.** Tres copias de la misma información i18n. Si mañana se internacionaliza, hay que recordar las tres.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 3.6 Storage keys, validaciones de email y límites de feedback son _magic values_

- **Evidencias.** `'verteae.user'`, `'verteae.settings'`, `'verteae.progress'` cada uno en su archivo; regex de email replicado en `account-link.ts:44`; límites 10/2000 caracteres en `feedback.ts:35-39`. Conviene centralizarlos en `core/constants`.
- **Esfuerzo:** Bajo · **Impacto:** Bajo–Medio.

### 3.7 Listado de tiempos del Picker y minuto step hardcodeados

- **Evidencia.** `time-picker.ts:81-87` salta de 5 en 5 minutos sin constante exportable; al cambiar a 15 hay que modificar cuatro métodos.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

---

## 4. Componentes

### 4.1 `nav-bar.html` repite 4 veces ~30 líneas idénticas (208 LOC totales)

- **Evidencia.** `src/app/shared/components/nav-bar/nav-bar.html`. Cada tab repite el envoltorio `<a … routerLinkActive>`, el span del indicador activo, y el SVG container; solo cambian `routerLink`, `aria-label` y el `path`.
- **Por qué merece la pena.** Es el ejemplo más claro de violación DRY visible en la base. Un sub-componente `<app-nav-tab [config]>` o un `@for` sobre un array de tabs reduce ~75 % el archivo, evita errores de copy/paste (la pestaña _Home_ usa `[routerLinkActiveOptions]="{ exact: true }"` y las demás no — posible bug latente en `/routine/session` activando `/routine`).
- **Esfuerzo:** Bajo · **Impacto:** Alto.

### 4.2 Patrón "fila de ajustes con chevron" duplicado en `help`, `legal`, `account-danger`

- **Evidencia.** El mismo SVG chevron-right (24 viewBox, mismas clases) y el mismo botón `flex w-full … py-4` se copia en `help.html`, `legal.html` y bloques de `account-link.html`. Existe `SettingsDangerRow` pero solo en `account-danger`.
- **Por qué merece la pena.** Un `SettingsLinkRow [label] [routerLink]` cabría aquí. Aumenta consistencia y permite añadir flecha animada, estado disabled, etc. en un único punto.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 4.3 `AppButton` y `AppButtonSecondary` son dos componentes con APIs casi idénticas

- **Evidencias.** `button.ts:8-12` y `button-secondary.ts:7-12` exponen `label`, `disabled`, `clicked`. Solo difiere `host: { class: 'block w-full' }` (presente en `AppButton`, ausente en `AppButtonSecondary` ⇒ inconsistencia documentada en AGENTS.md).
- **Por qué merece la pena.** Composición duplicada vs. un solo `<app-button [variant]="primary|secondary|ghost">`. Reduce mantenimiento del sistema de diseño.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 4.4 Ningún componente usa `ChangeDetectionStrategy.OnPush` (salvo uno)

- **Evidencia.** `rg "ChangeDetectionStrategy"` produce un único match (`reminder-preferences-card.ts`). El resto usa estrategia por defecto.
- **Por qué merece la pena.** Aunque la app es signal-first, mientras se siga ejecutando con Zone.js (ver §6.2) la estrategia por defecto re-evalúa todos los bindings en cada `setTimeout`, evento o promesa. La Angular Style Guide moderna y la guía de signals recomiendan **OnPush por defecto en componentes nuevos** salvo razón en contrario. Adoptarlo no rompe nada y prepara la app para zoneless.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 4.5 Componentes con instantáneas de tiempo que nunca se refrescan

- **Evidencias.**
  - `home/greeting.ts:12` → `now = signal(new Date())` solo se evalúa al construir el componente. "Buenos días" persiste si el usuario tiene la pestaña abierta más allá de mediodía.
  - Mismo patrón en `home/quote-card.ts:44`, `home/week-calendar.ts:16`, `history/stats.ts:15`, `history/month-calendar.ts:16` (inicializa `viewedMonth` con `new Date()` pero `todayKey` recalculado dentro de `progress.getDayState` también captura `new Date()` cada vez ⇒ inconsistente).
- **Por qué merece la pena.** Bugs reales con baja probabilidad de detección visual.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 4.6 `RoutineSessionExerciseStepper` re-implementa lógica de "siguiente pendiente"

- **Evidencia.** `exercise-stepper.ts:32-52` mezcla efectos de UI (avanzar índice) y de dominio (mark complete/uncomplete). Está acoplado al tipo `Exercise` y conoce las reglas de progresión.
- **Por qué merece la pena.** Convertirlo en _state machine_ extraíble (`SessionProgress`) facilita test y reuso. Importante si en el futuro se añade "saltar ejercicio" / "pausa".
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 4.7 Páginas estáticas grandes (`privacy.html` 11 KB, `terms.html` 9 KB, `faq.html` 5 KB)

- **Por qué merece la pena.** Texto legal duro en plantillas Angular ⇒ recompilación y bundle por cualquier cambio editorial. Mover a Markdown estático servido como asset o renderizar desde Supabase Storage permitiría editar sin re-deploy y reduce el bundle JS de esas rutas.
- **Esfuerzo:** Medio · **Impacto:** Medio (depende de la cadencia editorial).

---

## 5. Estado de la aplicación

### 5.1 La estrategia es coherente (signals + servicios `providedIn: 'root'`) pero le falta capa de "casos de uso"

- **Observación.** El uso de `signal/computed/effect` es idiomático y limpio. La debilidad está en que los componentes orquestan flujos cross-service (p. ej. `SettingsRoutine.onRemindersToggle` decide simultáneamente persistir setting y llamar push). Un _use case_ `EnableReminders` encapsularía la regla.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 5.2 No hay UI global de notificaciones / errores

- **Evidencia.** Errores de Supabase se devuelven como `{ error: string | null }` y cada pantalla decide qué hacer (`feedback.ts:51`, `account-link.ts:37`). Falla silencioso en cuanto se sale de esos casos (sesión, perfil, push).
- **Por qué merece la pena.** Un `NotificationService` con un `<app-snackbar>` raíz es una pieza mínima esperada en una app "profesional".
- **Esfuerzo:** Medio · **Impacto:** Alto.

### 5.3 `Difficulty` se guarda pero ningún consumidor la usa

- **Evidencia.** `SettingsService.setDifficulty/difficulty` existen, pero `rg difficulty` no localiza lectores en `features/`. Es estado muerto.
- **Por qué merece la pena.** O se usa para variar las rutinas/duraciones (mejora producto), o se elimina (limpieza). Mantenerlo da impresión de feature inacabada.
- **Esfuerzo:** Bajo · **Impacto:** Bajo (limpieza) / Alto (si se completa el producto).

### 5.4 La rutina seleccionada (`RoutineService._selectedRoutine`) no persiste

- **Evidencia.** Al recargar, vuelve a `getInitialRoutine`. Si el usuario eligió una rutina específica y vuelve, pierde el contexto. No hay sincronización a `localStorage` ni a Supabase del _selected_.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

---

## 6. Configuración y modernización

### 6.1 Acceso directo a `window`/`localStorage`/`document` desde servicios

- **Evidencias.** `settings.service.ts:22` (`window.matchMedia(...)` en inicializador de campo), `theme.service.ts:10-46` (manipulación directa de `document.documentElement`), `push.service.ts:64`, `seo.service.ts` (parcialmente protegido vía `DOCUMENT`).
- **Por qué merece la pena.** Inyectar `DOCUMENT`, `WINDOW` y un `StorageAdapter` permite testear sin DOM, prepara SSR/prerender (Angular 21 lo facilita), evita errores cuando matchMedia no esté disponible (algunos navegadores embebidos).
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 6.2 Zone.js como detector de cambios en lugar de **zoneless** (Angular 21)

- **Evidencia.** `app.config.ts` no incluye `provideZonelessChangeDetection`. La app es 100 % signals, sin RxJS más allá de un par de mapas; cumple los prerequisitos del modo zoneless oficial (estable en Angular 20+).
- **Por qué merece la pena.** Menor consumo de CPU, eliminación de monkey-patch de APIs nativas, simplifica `setInterval` (p. ej. `exercise-timer.ts:46`) y deja la app lista para Angular del futuro próximo (Signals as the only model).
- **Inconvenientes.** Hay que auditar componentes con `setInterval/Promise` sin signals para asegurarse de que disparan la detección.
- **Esfuerzo:** Medio · **Impacto:** Alto.

### 6.3 Falta de ESLint / angular-eslint

- **Evidencia.** `rg eslint` no devuelve ninguna config; `angular.json` no declara `lint`; `package.json` no incluye `@angular-eslint/*` ni `typescript-eslint`.
- **Por qué merece la pena.** Es la pieza más esperada en una codebase "nivel profesional". Detecta automáticamente muchas de las observaciones aquí (componentes sin OnPush, selectores duplicados, `any`, dead code, accesibilidad básica de plantillas via `@angular-eslint/template`).
- **Esfuerzo:** Bajo · **Impacto:** Alto.

### 6.4 Cobertura de tests prácticamente cero y el único spec está roto

- **Evidencias.**
  - Único fichero: `src/app/app.spec.ts`. Espera que la plantilla contenga `Hello, app-correccion-postural` — texto que no existe en `app.html`.
  - Vitest configurado en `tsconfig.spec.json` y `package.json`, pero sin un solo test real.
- **Por qué merece la pena.** Es la oportunidad más rápida de subir varios escalones de calidad: las utilidades puras (`calendar.utils.ts`, `exercise.utils.ts`) y los servicios con signals (`SettingsService`, `ProgressService`, `RoutineService`) son trivialmente testeables.
- **Esfuerzo:** Medio · **Impacto:** Alto.

### 6.5 Sin CI que ejecute build/test/format/lint

- **Evidencia.** El único workflow visible (`.github/workflows/version-bump.yml`) solo bumpea versión. AGENTS.md documenta convenciones de commit pero nada las verifica.
- **Por qué merece la pena.** Sin CI las normas se erosionan. Una matriz mínima `npm ci && npm run format:check && npm test && npm run build` evita regresiones.
- **Esfuerzo:** Bajo · **Impacto:** Alto.

### 6.6 `tsconfig` con strict moderado: faltan `noUncheckedIndexedAccess` y `exactOptionalPropertyTypes`

- **Evidencia.** `tsconfig.json:5-22` activa `strict`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature` (bien). No activa `noUncheckedIndexedAccess`, que detectaría casos como `routines[0]` retornando posible `undefined` (`routine.service.ts:51,72`).
- **Por qué merece la pena.** Captura una clase entera de bugs de "asumir que el índice existe", muy aplicables a esta base (calendars, semanas, ejercicios).
- **Inconvenientes.** Marca decenas de sitios a la vez en la primera activación; conviene gradual.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 6.7 `ngsw-config.json` se commitea con `https://example.supabase.co/**` placeholder

- **Evidencia.** `ngsw-config.json:39`. AGENTS.md indica que `scripts/generate-ngsw-config.mjs` lo regenera, pero un `ng build` directo (sin el script) deja la app con la URL placeholder y rompe el cache de la API en producción.
- **Por qué merece la pena.** Footgun. Más seguro: `ngsw-config.template.json` + el real en `.gitignore`, o generar siempre el JSON desde un único template.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 6.8 Cabeceras de seguridad ausentes en `vercel.json`

- **Evidencia.** `vercel.json` solo establece `Cache-Control` para tres rutas. No hay `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` ni `Strict-Transport-Security` explícito.
- **Por qué merece la pena.** Recomendación OWASP/web.dev. Bajo coste, gana puntos en Lighthouse y mejora postura frente a XSS.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 6.9 `Icon.png` (~2 MB) en `public/`

- **Evidencia.** `public/Icon.png` 2 077 716 bytes, sin uso aparente desde `index.html`/`site.webmanifest`.
- **Por qué merece la pena.** Si no se usa, eliminarlo ahorra ~2 MB en cada deploy y en cache de SW. Si se usa, debe optimizarse (sharp ya está en devDependencies).
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 6.10 Dependencia `heroicons` instalada pero no utilizada

- **Evidencia.** AGENTS.md sugiere "inline SVG from Heroicons (package heroicons is installed)" pero `rg "from 'heroicons"` no devuelve nada; todos los SVG están copiados a mano en plantillas. La dependencia añade peso al `node_modules` sin valor.
- **Por qué merece la pena.** O usarla (tree-shake automático con un `IconRegistry`) o quitarla. Lo actual es lo peor de ambos mundos.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 6.11 `AGENTS.md` desincronizado con el código

- **Evidencia.** AGENTS.md dice "Two `effect()` calls in `app.ts` sync CSS classes to `<html>`: `dark` y `reduce-animations`". El `app.ts` actual (43 líneas) **no** contiene esos `effect()`; viven en `ThemeService`. Similar deriva en el manejo de la versión y en el flujo de Push.
- **Por qué merece la pena.** AGENTS.md es la fuente de verdad para humanos y agentes. Si miente, da seguridad falsa.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

---

## 7. Tipado y modelos

### 7.1 DTO de Supabase castado con `as` en vez de validado

- **Evidencias.** `supabase.service.ts:107` (`return data as ProfileData`), `:155` (`data.map((row: { date: string }) => row.date)`). Si el esquema cambia en migraciones, TypeScript no lo detectará.
- **Por qué merece la pena.** Combinado con §3.3, los esquemas (Zod) eliminan estos `as` y dan parseo defensivo en runtime.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 7.2 `environment` consultado vía `'siteUrl' in environment` y `typeof`

- **Evidencia.** `seo.service.ts:78-89`. Significa que no hay tipo `Environment` fuerte; el template puede tener o no `siteUrl`.
- **Por qué merece la pena.** Una `interface Environment { … }` con campos opcionales explícitos elimina la introspección runtime.
- **Esfuerzo:** Bajo · **Impacto:** Bajo–Medio.

### 7.3 Currents step de onboarding como `number` mágico

- **Evidencia.** `onboarding.ts:30` `currentStep = signal<number>(0)`. `onboarding.html:4` `currentStep() >= 1 && currentStep() <= 3`. Hardcoded "Paso {{currentStep()}} de 3".
- **Por qué merece la pena.** Tipar como unión (`'intro'|'goal'|'time'|'reminders'|'ready'`) o array tipado de pasos abre/cerrado para añadir pasos.
- **Esfuerzo:** Bajo · **Impacto:** Bajo–Medio.

### 7.4 Eventos DOM siempre casteados a mano

- **Evidencia.** `account-link.ts:28`, `feedback.ts:29`, `profile.ts:27` repiten `(event.target as HTMLInputElement).value`. Es síntoma de **no usar Forms** (template-driven o signal-based).
- **Por qué merece la pena.** Angular 21 introduce **Signal Forms** (estable o developer-preview según release). Migrar formularios sencillos a signal forms o `FormControl` da validación declarativa.
- **Esfuerzo:** Medio · **Impacto:** Medio.

---

## 8. Errores potenciales, code smells y dependencias

### 8.1 `setInterval` en `RoutineSessionExerciseTimer` puede contar con error de drift

- **Evidencia.** `exercise-timer.ts:46-58` decrementa una variable interna `current` por tick de 1000 ms sin medir `performance.now()`. Si el navegador throttlea (pestaña en background) el tiempo real divergirá del contado.
- **Por qué merece la pena.** El sumario de la sesión (`session.ts:36`) sí mide tiempo real, pero el ejercicio individual no. UX inconsistente.
- **Esfuerzo:** Bajo · **Impacto:** Bajo–Medio.

### 8.2 `[routerLinkActiveOptions]={ exact: true }` solo en `/home`

- **Evidencia.** `nav-bar.html:12`. Las pestañas `/routine`, `/history`, `/settings` no usan `exact`. Cuando se está en `/routine/session`, el tab "Rutina" se marca activo (aunque la barra está oculta en esa ruta, sigue siendo un bug latente).
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 8.3 `Promise.all([…]).catch(...)` no captura errores de promesas resueltas con `{ error }`

- **Evidencia.** `supabase.service.ts:268-276` (`resetAllUserData`) hace `Promise.all([deleteAllSessions, deletePushSubscriptions, resetProfile]).catch(...)`, pero estas funciones nunca _rechazan_ — siempre resuelven a `{ error: string | null }`. El `.catch` es código muerto. Si una falla parcialmente, `signOut` se ejecuta igual con datos a medio limpiar.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 8.4 `PushService.effect` puede provocar escrituras a Supabase sin suscripción real

- **Evidencia.** `push.service.ts:22-30` actualiza la suscripción cada vez que cambia `remindersEnabled/reminderTime/activeDays`, pero solo si `permissionState === 'granted'`. Si la suscripción se perdió (cache del navegador, cambio de SW) la fila en Supabase puede quedar huérfana y los cambios no se propagan.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 8.5 Bootstrap dispara 1 RTT + 3 RTT incluso para usuarios anónimos sin datos

- **Evidencia.** `app.config.ts:32-45`: `signInAnonymously()` → `Promise.all([loadCompletedDates(), loadSessionDurations(), loadProfile()])`. Para un visitante nuevo, los tres queries devuelven 0 filas pero suman ~300 ms de latencia al primer pintado. `loadCompletedDates` además es **redundante** con `loadSessionDurations` (la fecha viene en cada fila de sesión).
- **Por qué merece la pena.** Eliminar la doble query a `sessions` ahorra coste y latencia trivialmente.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 8.6 RxJS sigue como dependencia "pesada" usada en 2 sitios

- **Evidencia.** `app.ts` y `seo.service.ts` la usan para mapear `router.events`. Es legítimo, pero ya existe `toSignal` y se puede convertir el router events stream a signal nativamente sin filtros si Angular añadiera más helpers. Mantenerla está bien, pero monitorizar si una futura `router.events` con signals la deja como dependencia testimonial.
- **Esfuerzo:** — · **Impacto:** Informativo.

### 8.7 Posible inconsistencia de hora si el navegador y el cron del Edge Function divergen

- **Evidencia.** `push.service.ts:59` envía `Intl.DateTimeFormat().resolvedOptions().timeZone`. El Edge Function cron asume coincidencia minuto a minuto (AGENTS.md). Si el usuario está en un huso con offset fraccionario (Nepal, India, Newfoundland) o cambia de huso de viaje, las notificaciones podrían perder un minuto.
- **Por qué merece la pena.** Push notifications con horario tienen baja tolerancia a fallos sin la app abierta.
- **Esfuerzo:** Medio · **Impacto:** Medio.

---

## 9. Supabase y seguridad

### 9.1 Repositorios sin tipos generados (`@supabase/supabase-js` Database types)

- **Evidencia.** `createClient(...)` sin generic `Database`. Cada `.from('sessions')` devuelve `any`. Supabase CLI puede generar tipos (`supabase gen types typescript`).
- **Por qué merece la pena.** Tipado E2E desde la columna SQL hasta el `signal`. Captura renombrados de columna en compilación.
- **Esfuerzo:** Bajo · **Impacto:** Alto.

### 9.2 `auth.users` queda con un usuario anónimo por visita

- Ver §1.8. Recomendación de Supabase: hacer "lazy anon sign-in" en cuanto se vaya a escribir, no en el bootstrap. Documentación de Supabase sobre Anonymous Auth indica explícitamente que cada visitante crea un MAU y aconseja borrar anónimos huérfanos con un cron o pg_cron.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 9.3 No hay índices visibles para `sessions.user_id, date` ni `push_subscriptions.user_id`

- **Evidencia.** Migraciones de `push_subscriptions` añaden `unique (user_id, endpoint)` (sirve como índice) pero `sessions` se consulta por `user_id` (`loadCompletedDates`/`loadSessionDurations`) sin índice mostrado en las migraciones del repo (puede vivir en migraciones previas no commiteadas — AGENTS.md lo reconoce). Documentar/regenerar `supabase db pull` para tener todo el esquema en VCS.
- **Esfuerzo:** Bajo · **Impacto:** Medio (importante cuando crezca el dataset).

### 9.4 La política RLS solo es óptima en `push_subscriptions`

- **Evidencia.** `20260626160422_harden_security_and_rls.sql` aplica el patrón `(select auth.uid())` y rol `authenticated` a `push_subscriptions`, recomendado por el linter de Supabase (regla `0003_auth_rls_initplan`). Conviene revisar si `sessions`, `profiles` y `suggestions` también lo necesitan: no aparecen en las migraciones del repo, lo que sugiere que estén creadas fuera de VCS y posiblemente sin la optimización.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 9.5 `VAPID_PUBLIC_KEY` en cliente está bien, pero falta documentación de rotación

- Es público por definición, no es vulnerabilidad. Sin embargo, no hay procedimiento documentado de rotación si se compromete la pareja. Como mínimo, documentar.
- **Esfuerzo:** Bajo · **Impacto:** Bajo (informativo).

---

## 10. Accesibilidad y SEO (auditoría rápida)

### 10.1 La barra inferior está bien etiquetada, pero los iconos inline pueden agruparse mejor

- `nav-bar.html` usa `aria-label` por anchor y `aria-current` por isActive — correcto. La acumulación de SVGs in-template, en cambio, hace difícil aplicar `aria-hidden="true"` de forma consistente; algunos lo tienen, otros no (`session.html:30` no).
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 10.2 `:focus-visible` global definido en `styles.css` — bien. Falta `prefers-reduced-motion`

- `styles.css:142-149` solo gestiona focus. No se respeta `prefers-reduced-motion: reduce` a nivel CSS global (solo el flag interno `reduce-animations`). web.dev recomienda media query nativa además del toggle.
- **Esfuerzo:** Bajo · **Impacto:** Bajo–Medio.

### 10.3 `SeoService` aplica `noindex` a casi todo

- `seo.constants.ts` declara `noindex, nofollow` para `home`, `routine`, `history`, `settings/*`. Único indexable: `/onboarding`. Para una PWA es discutible y depende del SEO deseado: si quieres tráfico orgánico hacia rutinas o FAQ, conviene revaluar.
- **Esfuerzo:** Bajo · **Impacto:** Contextual.

---

## Las 10 mejoras que más elevarían la calidad del proyecto

| #   | Mejora                                                                                                                                                                                                                                                                                                            | Por qué tiene el mayor impacto                                                                                                                                          |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Romper `SupabaseService` en repositorios por agregado** (auth, profile, sessions, suggestions, push).                                                                                                                                                                                                           | Es la decisión arquitectónica que más limita la testabilidad, la separación de capas y la futura sustitución del backend. Habilita prácticamente el resto del refactor. |
| 2   | **Introducir una capa de Repository + cola/retry, eliminar las llamadas _fire-and-forget_** (`onboarding.confirm`, `session.onAllCompleted`, `app.config.ts:46`) y persistir realmente el `name` del usuario en `profiles`.                                                                                       | Soluciona pérdida silenciosa de datos del usuario (bug real) y prepara comportamiento offline.                                                                          |
| 3   | **Configurar ESLint con `@angular-eslint` + `typescript-eslint` y un CI mínimo** (`format:check`, `lint`, `test`, `build`).                                                                                                                                                                                       | Es la pieza más esperable en un proyecto profesional y bloquea de forma automática muchas de las observaciones de esta auditoría.                                       |
| 4   | **Activar `provideZonelessChangeDetection()`** y adoptar `ChangeDetectionStrategy.OnPush` por defecto en componentes nuevos.                                                                                                                                                                                      | Beneficio inmediato de rendimiento, código mejor alineado con Angular ≥ 20 y con la apuesta signals-first del proyecto.                                                 |
| 5   | **Escribir tests reales (Vitest)** comenzando por utilidades puras y servicios con señales (`progress.service`, `routine.service`, `settings.service`, `calendar.utils`, `exercise.utils`) y arreglar `app.spec.ts`.                                                                                              | Hoy la cobertura es 0; añadir incluso 30 tests bien elegidos cambia drásticamente la red de seguridad.                                                                  |
| 6   | **Componer la nav-bar y las filas de Settings como sub-componentes data-driven** (`<app-nav-tab>`, `<app-settings-link-row>`) y unificar `AppButton/AppButtonSecondary` con `variant`.                                                                                                                            | Elimina la mayor concentración de duplicación visual y previene desviaciones (p. ej. `routerLinkActiveOptions` inconsistente).                                          |
| 7   | **Tipar Supabase con `Database` generado por la CLI** y validar las respuestas con un esquema (Zod/Valibot) — eliminando los `as ProfileData` y los `typeof`/`includes` esparcidos por los servicios persistidos.                                                                                                 | Coste bajo, cobertura E2E del tipado, captura cambios de schema en compilación.                                                                                         |
| 8   | **Extraer un `persistentSignal(key, schema, defaults)` o `StorageAdapter`** para `UserService`, `SettingsService` y `ProgressService`, y centralizar `STORAGE_KEYS`.                                                                                                                                              | Quita ~80 líneas duplicadas, abre la puerta a SSR/tests y elimina los `try {} catch {}` huérfanos.                                                                      |
| 9   | **Servicio de notificaciones global (`NotificationService` + snackbar/toast)** que reemplace los mensajes inline ad-hoc.                                                                                                                                                                                          | Cierra el bucle de errores que hoy se pierden y aporta una pieza de UX casi mandatoria.                                                                                 |
| 10  | **Sanear documentación y configuración**: actualizar `AGENTS.md` para reflejar `app.ts`/`ThemeService`, sustituir `ngsw-config.json` placeholder por un template gitignorado, añadir cabeceras de seguridad en `vercel.json` y eliminar `heroicons` (o usarlo de verdad) y `public/Icon.png` (2 MB) si no se usa. | Pequeños arreglos individuales cuyo impacto conjunto en confiabilidad, deploy y postura de seguridad es desproporcionado al esfuerzo.                                   |

---

> **Conflictos de recomendación a tener en cuenta**
>
> - Activar **zoneless** (§6.2) y **OnPush** (§4.4) en paralelo puede enmascarar bugs si algún `setInterval` (p. ej. `exercise-timer`) no notifica una signal. Recomendado en este orden: 1) auditar timers/Promises, 2) OnPush en componentes nuevos, 3) zoneless al final.
> - **Capa de dominio explícita** (§1.2) vs. mantener la simplicidad de un MVP solo: es una decisión de negocio. Si el alcance se queda en PWA personal, postponerlo es válido; si se planea pasar a multi-tenant / social, vale invertir cuanto antes.
> - **Zod/Valibot** (§3.3 y §7.1) añade ~10 KB al bundle. Para una PWA con presupuesto inicial de 600 KB compensa, pero conviene confirmar con `ng build --stats-json` y verificar contra el budget de `angular.json`.
