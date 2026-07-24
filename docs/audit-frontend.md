# Auditoría Exhaustiva del Frontend — Verteae

> Proyecto: PWA Angular 21 (standalone + signals + Tailwind v4) sobre Vercel + Supabase.  
> Versión analizada: `1.0.7`. Esta auditoría no introduce cambios; cada observación incluye evidencia, justificación, esfuerzo (B/M/A) e impacto (B/M/A).

---

## 1. Arquitectura y Servicios

### 1.1 `SupabaseService` con cinco responsabilidades mezcladas

- **Qué se ha encontrado.** `src/app/shared/services/supabase.service.ts` (289 líneas) actúa simultáneamente como cliente Supabase, capa de autenticación, repositorio de `profiles`, repositorio de `sessions`, repositorio de `suggestions`, repositorio de `push_subscriptions` y orquestador de reset (`resetAllUserData`).
- **Evidencia.** Secciones `─── Auth ───`, `─── Profile ───`, `─── Sessions ───`, `─── Suggestions ───`, `─── Push subscriptions ───` en el mismo archivo. La función `resolveAuthProvider()` está suelta al final.
- **Por qué es un problema.** Viola el principio de responsabilidad única (Angular Style Guide “Single responsibility / Service” y Google TS guide). Cualquier feature que toque sesiones acarrea todo Supabase en su árbol de dependencias, dificulta los mocks en tests y hace que añadir RLS-per-table o cambiar de proveedor sea cirugía mayor.
- **Beneficios.** Tests más simples (mockear `SessionRepository` ≠ mockear `AuthService`), tree-shaking más fino, fronteras más claras para retries/observabilidad. Habilita futuras migraciones (p.ej. Edge Functions) sin tocar UI.
- **Inconvenientes.** Es refactor amplio; hay que coordinar nombres para no romper imports.
- **Esfuerzo:** Medio · **Impacto:** Medio-Alto.

### 1.2 `RoutineDataService` es un wrapper sin valor

- **Qué se ha encontrado.** `routine-data.service.ts` solo expone `getRoutines()` que devuelve la constante `ROUTINES`. Sin asincronía, sin cache, sin transformación.
- **Por qué es un problema.** Añade indirección sin abstraer nada real. La Angular Style Guide recomienda evitar servicios "anémicos" (LIFT). Además se inyecta vía `inject(RoutineDataService)` en `RoutineService`, lo que sugiere falsa intención de I/O.
- **Beneficios.** Eliminarlo (importar `ROUTINES` directamente en `RoutineService`) o, al revés, justificarlo si en el futuro alojará una llamada `HttpClient`/Supabase (entonces conviene declarar el contrato con `Observable<Routine[]>` y un `signal` derivado para preparar el cambio).
- **Esfuerzo:** Bajo · **Impacto:** Bajo (limpieza).

### 1.3 Conflicto de nombres `Routine` (modelo) vs `Routine` (página) vs `SettingsRoutine`

- **Evidencia.** `src/app/features/routine/routine.ts` exporta `class Routine`; `routine.model.ts` exporta `interface Routine`. La página tiene que aliasar: `import { Routine as RoutineModel } from '../../shared/models/routine.model'`. Adicionalmente `src/app/features/settings/components/routine/routine.ts` exporta `SettingsRoutine`.
- **Por qué es un problema.** Es una colisión semántica que la Angular Style Guide desaconseja: los nombres de componente deberían usar el sufijo `Page` o `Component` cuando coinciden con un dominio, o renombrar el modelo (`RoutineDefinition`). Aliasar en cada import añade fricción y fragilidad.
- **Esfuerzo:** Bajo · **Impacto:** Bajo (legibilidad, prevención de bugs).

### 1.4 `effect` para persistir en `localStorage` se ejecuta también con el valor hidratado

- **Evidencia.** `settings.service.ts`, `user.service.ts`, `progress.service.ts`: en el constructor leen `localStorage`, `set()` los signals y luego registran un `effect()` que vuelve a serializar.
- **Por qué es un problema.** Tras la hidratación inicial, el primer disparo del `effect` rescribe en disco el mismo objeto (write idempotente pero innecesario). Si más adelante se introduce un canal `BroadcastChannel` o sincronización por pestañas, esto provoca eco. La hidratación desde nube en `provideAppInitializer` no usa una sola transacción (varias mutaciones → varios writes).
- **Beneficios.** Aglutinar con `untracked` o un `effect` con `equal`, o un único método `persist()` debounced reduciría I/O y futuros side-effects. También facilita testear escribir solo cuando algo cambia realmente.
- **Esfuerzo:** Bajo-Medio · **Impacto:** Bajo (mejora higiénica y prepara multi-pestaña).

---

## 2. Componentes y Templates

### 2.1 `nav-bar.html` repite 4 bloques casi idénticos (152 líneas)

- **Evidencia.** Cuatro `<a routerLink>` con la misma estructura: contenedor, span del fondo activo, SVG y `routerLinkActive`. Variables locales (`#homeRla="routerLinkActive"`, etc.).
- **Por qué es un problema.** Es lógica/markup duplicado. Cualquier cambio visual debe replicarse 4 veces (alta probabilidad de divergencias). Va contra DRY y la Angular Style Guide.
- **Beneficios.** Un array `TABS = [{path,label,iconPath,…}]` recorrido con `@for` da un template < 40 líneas, facilita añadir nuevas pestañas y permite expresar reglas (badge, dot) de forma uniforme. La pseudo-clase `[aria-current]` ya está bien gestionada.
- **Inconvenientes.** Hay que tipar bien los paths SVG. Considerar opciones para los iconos (ver §6.4).
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 2.2 `faq.html` con 6 acordeones casi clonados

- **Evidencia.** 127 líneas, cada `<details>` repite SVG chevron + clases + estructura. Contenido en duro.
- **Beneficios.** Extraer un array `FAQ_ITEMS = [{q, a}]` y usar un único `@for`. Mejora i18n (§13) y deja una superficie única para validar accesibilidad del acordeón.
- **Esfuerzo:** Bajo · **Impacto:** Bajo-Medio.

### 2.3 `month-calendar.html` y `week-calendar.html`: cinco ramas `@if/@else if` por estado

- **Evidencia.** Cada estado (`complete`, `today-complete`, `today`, `pending`, `future`/`empty`) duplica el `<div role="img">…<span>` con solo cambios de clases.
- **Por qué es un problema.** Lógica visual dispersa en HTML: añadir un nuevo estado (p.ej. “parcial”, “festivo”) implica replicar bloques. Es uno de los “anti-patrones de template”: usar el HTML como mapa de estilos.
- **Beneficios.** Centralizar en un componente `<app-calendar-day [state]>` con un `Record<DayState, string>` para clases (o un mapa de estilos vía signals) reduce los dos templates a una iteración limpia y unifica la accesibilidad (`role="img"` + `aria-label`).
- **Esfuerzo:** Bajo-Medio · **Impacto:** Medio.

### 2.4 Diálogos copian la misma plumería (focus trap + Escape + restore focus)

- **Evidencia.** `time-picker.ts` (104 líneas) e `instructions-sheet.ts` (89 líneas) repiten: `viewChild('dialogPanel')`, `savedFocus`, `onDocumentKeydown`, `effect` para abrir/cerrar, y el uso de `dialog.utils.ts`.
- **Por qué es un problema.** Es DRY de 2 instancias, pero el patrón crecerá (si se añade un sheet de confirmación, de filtros, etc.). Además, no se usa el elemento HTML `<dialog>` ni `inert` de forma uniforme (sí en `time-picker`, no en `instructions-sheet`).
- **Beneficios.**
  1. Crear una `DialogController`/`@Directive [appDialog]` que encapsule open/close + focus + Escape + body scroll lock.
  2. Considerar el elemento nativo `<dialog>` o el [Popover API] cuando aplique — gana modal nativo, soporte de top-layer y `::backdrop`.
- **Esfuerzo:** Medio · **Impacto:** Medio (UX/accesibilidad consistente y menos código).

### 2.5 `exercise-tile.html` con 3 vistas inline (113 líneas)

- **Evidencia.** “COMPLETED”, “ACTIVE”, “PENDING” como tres bloques `@if/@else if/@else` dentro del mismo template. Cada uno con su SVG inline, clases, ARIA.
- **Por qué es un problema.** La complejidad ciclomática del template es alta y mezcla 3 estilos visuales muy distintos en un único componente “presentacional”. Se acerca a un “God template”.
- **Beneficios.** Mantener `RoutineSessionExerciseTile` como orquestador y extraer `ExerciseTilePending`, `ExerciseTileActive`, `ExerciseTileCompleted`. Cada uno con su test/visual y propio contrato. La complejidad estará donde corresponde.
- **Inconvenientes.** Pequeña fragmentación. Es opcional si el componente no va a crecer.
- **Esfuerzo:** Bajo-Medio · **Impacto:** Bajo-Medio.

### 2.6 Botones “genéricos” reciben `label` por input y emiten `clicked`, perdiendo `<button>` semántico

- **Evidencia.** `app-button` envuelve un `<button>` con `(click)="clicked.emit()"`. El consumidor no puede pasar contenido proyectado (icono + texto), tipos de botón distintos (`submit`), atributos ARIA adicionales, ni el evento `MouseEvent` real.
- **Por qué es un problema.** Limita la composición y obliga a evitar el componente cuando se necesita un botón con icono (mira `account-link.html`, donde se pinta otro `<button>` a mano para Google). Tampoco hereda `aria-describedby`, ni `form`, ni `name`.
- **Beneficios.** Migrar a `<button appButton variant="primary">…</button>` con proyección de contenido + `host-binding` para clases, o ofrecer un input opcional `iconStart`/`iconEnd`. El refactor habilita reutilización real.
- **Inconvenientes.** Tocar muchos puntos de uso.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 2.7 Componentes que solo navegan (`router.navigate(['/x'])`) podrían ser `routerLink` puro

- **Evidencia.** `SettingsHelp`, `SettingsLegal`, `SettingsAccountDanger` (parcial), `SettingsTerms`, `HomeRoutineCard.changeRoutine()`, `SettingsProfile.goToAccountLink()`, etc. Inyectan `Router` solo para emitir navegación.
- **Por qué es un problema.** Añade un `inject(Router)` y un método sin valor; pierde preserved scroll/`router-link-active`, accesibilidad gratuita y dificulta el “middle-click → abrir en pestaña” (estos componentes son SPA-only pero igualmente, click + modificadores deben funcionar).
- **Beneficios.** `routerLink` declarativo. Menos código TS, menos imports, menos superficie a testear.
- **Esfuerzo:** Bajo · **Impacto:** Bajo-Medio.

### 2.8 `HomeGreeting`, `HomeQuoteCard`, `HomeWeekCalendar`, `HistoryMonthCalendar` capturan `new Date()` una vez

- **Evidencia.** `private readonly now = signal(new Date())` en constructor, nunca actualizado. `quote-card` calcula el día del año; si el usuario deja la app abierta cruzando medianoche, no cambia el saludo, ni el día actual, ni la frase del día.
- **Por qué es un problema.** PWA suele permanecer abierta como ventana instalada; bugs sutiles de “sigue diciendo Buenas noches a la mañana siguiente”. Para `week-calendar` no cambia el resaltado de “hoy”.
- **Beneficios.** Un `TimeService` con `now` actualizable cada minuto (o cuando `visibilitychange === 'visible'`) resuelve a coste mínimo y centralizado.
- **Inconvenientes.** Hay que evitar un timer que dispare effects masivos: emitir solo cuando cruza el minuto/medianoche.
- **Esfuerzo:** Bajo · **Impacto:** Medio (UX correcta en sesiones largas).

### 2.9 `Onboarding` mantiene 4 estados “draft” que duplican `SettingsService`

- **Evidencia.** `onboarding.ts` mantiene `selectedGoal`, `reminderTime`, `remindersEnabled`, `activeDays` como signals locales, y solo en `confirm()` los vuelca a los servicios.
- **Por qué es bueno.** El patrón “staging” evita persistir antes de confirmar — está bien. **Pero** `confirm()` hace 5 llamadas síncronas a settings (cada una dispara el `effect` de persistencia → 5 writes).
- **Beneficios.** `SettingsService.applyOnboarding(payload)` que actualiza con un único `update()` reduce los writes, deja transacción atómica y limita el ruido en la nube si se conecta el flush a Supabase.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

---

## 3. TypeScript

### 3.1 `as ProfileData` sin validación runtime tras `loadProfile()`

- **Evidencia.** `supabase.service.ts` línea ~107: `return data as ProfileData;`. No hay verificación de que `goal` esté en `GOAL_VALUES`; si el backend cambia (o un usuario manipula la DB), `UserService.hydrate()` solo filtra `name` y `goal` parcialmente y deja al app en estado inconsistente.
- **Por qué es un problema.** TS guide recomienda no usar `as` salvo casos justificados. El payload externo es input no confiable, debería validarse (zod-lite manual o función `parseProfile`).
- **Beneficios.** Protege contra rotos de contrato; eventos limpios de error si el shape se rompe.
- **Esfuerzo:** Bajo · **Impacto:** Medio (robustez frente a cambios de schema).

### 3.2 Tipados sueltos en `route` para guards y resolvers

- **Evidencia.** En `app.config.ts`: `import('@angular/router').ActivatedRouteSnapshot` se usa en línea, dentro de helpers locales (`getTabPath`, `getFullPath`). El parámetro inferido como `any` por uso ad-hoc.
- **Beneficios.** Importar `ActivatedRouteSnapshot` arriba y tipar las funciones explícitamente. Pequeño, mejora editor support.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 3.3 Inputs de funciones manipulan `Event` y castean al vuelo

- **Evidencia.** Patrón repetido en `settings/profile.ts`, `account-link.ts`, `feedback.ts`: `(event.target as HTMLInputElement).value`. Cada componente lo reescribe.
- **Por qué es un problema.** Es código copiado, no tipado de forma reutilizable y rompe en custom elements. Además no normaliza (`trim`, validación) consistentemente.
- **Beneficios.** Una pequeña directiva `[ngModelValue]` o un helper `eventValue(e)` evitarían el cast en cada handler. Aún mejor: migrar a **Signal Forms** (Angular 21 trae la API estable) o **Reactive Forms** ligados a signals (`toSignal(form.valueChanges)`).
- **Esfuerzo:** Bajo (helper) / Alto (Signal Forms full) · **Impacto:** Medio.

### 3.4 `Quote.text/author`, `GoalOption`, `TimeOfDayOption`, `FAQ` — interfaces declaradas inline dentro del componente

- **Evidencia.** `quote-card.ts`, `step-goal.ts`, `step-time-of-day.ts` definen interfaces locales que solo se usan ahí, mezcladas con datos.
- **Por qué es discutible.** Para datos verdaderamente locales está bien; pero `Quote` y `FAQItem` representan contenido que debería poder localizarse, testearse y eventualmente cargarse remotamente. Extraerlos a `src/app/shared/data/` les da el mismo trato que `EXERCISES`.
- **Esfuerzo:** Bajo · **Impacto:** Bajo (prepara i18n y separación contenido/UI).

### 3.5 Magic strings de IDs (`'activacion-manana'`, `'/home'`, `'/settings/account'`)

- **Evidencia.** `routine.service.ts` referencia `'activacion-manana'` en `getInitialRoutine`. Las rutas se escriben como literales en 12+ sitios (`router.navigate(['/home'])`, `routerLink="/settings/account"`…).
- **Beneficios.** Una constante `ROUTES = { home: '/home', settingsAccount: '/settings/account', … } as const` (o el patrón [`createUrlTreeFromSegments`] que Angular ofrece) elimina el riesgo de typos y centraliza renombrados.
- **Esfuerzo:** Bajo · **Impacto:** Bajo-Medio.

---

## 4. RxJS y Reactividad

### 4.1 Suscripciones sin `takeUntilDestroyed`

- **Evidencia.**
  - `App.constructor()`: `this.swUpdate?.versionUpdates.pipe(filter(...)).subscribe(() => window.location.reload());`
  - `SeoService.constructor()`: `this.router.events.pipe(filter(...)).subscribe(...)`
  - `SupabaseService.onAuthStateChange((event, session) => …)` (callback del SDK, no Rx).
- **Por qué es un problema.** En servicios `providedIn: 'root'` el leak es teórico (viven hasta cerrar app), pero Angular 16+ recomienda `takeUntilDestroyed()` explícito como política, y para `App` directamente: si en el futuro se reusa en tests/SSR la suscripción puede quedar colgada. En servicios suele estar bien; en componentes nunca debería hacerse a pelo.
- **Beneficios.** Política uniforme: todo `.subscribe()` lleva `takeUntilDestroyed()`. Resistente a futuras pruebas y a refactors que muevan código de root a feature scope.
- **Esfuerzo:** Bajo · **Impacto:** Bajo (preventivo).

### 4.2 `SeoService` consume eventos del router con RxJS, pero el resto usa `toSignal`

- **Evidencia.** `app.ts` usa `toSignal(router.events.pipe(filter NavigationEnd))` para `showNav`, mientras `seo.service.ts` se suscribe imperativamente.
- **Beneficios.** Unificar a `toSignal`/`effect` para coherencia (signals-first según AGENTS.md), reduce líneas y deja a `SeoService` solo tocando el DOM dentro de un `effect`. La idempotencia ya está bien (selector único por id).
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 4.3 RxJS sigue siendo una dependencia significativa para uso muy limitado

- **Evidencia.** Solo se importan operadores `filter`, `map` y se usa `subscribe`. Toda la lógica de estado es signals. No hay observables de negocio (HTTP usa el cliente Supabase, no `HttpClient`).
- **Beneficios.** Mantener RxJS está bien (router y `SwUpdate` lo devuelven). No conviene eliminarlo, **pero** confirma que `Signals` es el modelo principal: cualquier nueva feature debería privilegiar `signal`/`computed`/`resource()` (Angular 19+ `resource`/`linkedSignal` están disponibles en 21 — ver §5.3).
- **Esfuerzo:** N/A · **Impacto:** Direccional.

---

## 5. Signals y Reactividad Moderna

### 5.1 Falta `ChangeDetectionStrategy.OnPush` en la mayoría de componentes

- **Evidencia.** Solo `ReminderPreferencesCard` declara `changeDetection: ChangeDetectionStrategy.OnPush`. El resto (≈ 35 componentes) confía en CD por defecto.
- **Por qué es un problema.** Con signals + Zoneless, OnPush importa menos para corrección, pero hoy el proyecto **sí usa zone.js** (no se configura `provideZonelessChangeDetection` ni `provideExperimentalZonelessChangeDetection`). En Zone-based, cada microtask del SDK Supabase, cada `setInterval`, cada evento dispara un tick global; OnPush + signals son más predecibles y baratos en árboles grandes.
- **Beneficios.** Marca el camino hacia zoneless (Angular 21 lo soporta como estable). Activar OnPush universal vía `bootstrapApplication({ providers: [provideExperimentalZonelessChangeDetection()] })` o, antes de eso, añadir `changeDetection: OnPush` por defecto.
- **Inconvenientes.** Requiere comprobar que no haya código que confíe en CD automático tras `setTimeout`/promesas (ej: `exercise-timer` setInterval, navegación `router.navigate`). Migración por fases.
- **Esfuerzo:** Medio · **Impacto:** Medio (rendimiento + futuro-proof).

### 5.2 `exercise-timer` usa dos `effect` con `setInterval`

- **Evidencia.** `exercise-timer.ts`: un `effect` resetea `total`/`remaining`, otro arranca el `setInterval`. La mutación `current--` está fuera del sistema de signals (variable local). La inicial dispara `effect` con `t = durationSeconds()` y el intervalo lee `current` no `remaining()`.
- **Por qué es discutible.**
  1. Si en mitad de la cuenta cambia `durationSeconds` (improbable hoy, pero los inputs son reactivos), el intervalo viejo se limpia pero el nuevo se reinicia desde `t`, perdiendo el progreso → poco crítico.
  2. Si la pestaña se va a background en móvil, los `setInterval` se ralentizan o pausan: la duración medida y la del timer divergen.
  3. `effect` que crean `setInterval` se podría reemplazar por un `signal` `intervalTick` con `linkedSignal`/`afterNextRender`, o el patrón AsyncContext.
- **Beneficios.** Anclar a `Date.now()` (drift-free) y usar `requestAnimationFrame` cuando esté visible.
- **Esfuerzo:** Bajo · **Impacto:** Medio (precisión del workout, especialmente en sesiones largas).

### 5.3 No se aprovechan `resource()` / `linkedSignal()` para datos remotos

- **Evidencia.** El cargado inicial vive en `provideAppInitializer` y `SupabaseService` con `Promise`. No hay flag de “cargando” reactiva (`loading`/`error`/`value`) accesible para la UI.
- **Por qué es relevante.** Angular 19+ introdujo `resource()` para encapsular request asíncrono + signal de estado + cancelación. Es ideal para `loadProfile`/`loadCompletedDates`. Permite mostrar skeletons (§14.1) sin escribir “store” manual.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 5.4 Persistencia y sync: lógica imperativa que podría ser un `linkedSignal` con estrategia

- **Evidencia.** `effect()` en services serializa JSON tras cada cambio. La nube se rellena en `bootstrap` y se reescribe en `markSession`, sin reconciliación cliente-cloud (last-write-wins en local).
- **Beneficios.** Una abstracción `persistedSignal(key, schema)` reutilizable elimina el patrón duplicado en 3 servicios. Para nube, un `linkedSignal` que reciba el remoto deja la verdad reactiva.
- **Esfuerzo:** Medio · **Impacto:** Medio (consistencia y testabilidad).

---

## 6. Estilos y Diseño

### 6.1 Fuentes en TTF en lugar de WOFF2

- **Evidencia.** `public/fonts/` con 6 archivos `.ttf` (~285 kB en disco). `styles.css` usa `format('truetype')`.
- **Por qué es un problema crítico para CWV.** WOFF2 reduce ~60–70% el tamaño y es soportado en todos los navegadores modernos. Las fuentes son recurso bloqueante de render para texto custom (mitigado por `font-display: swap`, pero sigue ocupando banda y produce FOUT prolongado en conexiones lentas).
- **Beneficios.** Mejora directa de LCP/INP, menos transferencia, igual fidelidad. Además sería razonable subdividir vía `unicode-range` (Latin) ya que la app es solo es-ES.
- **Esfuerzo:** Bajo (script con `fonttools`/`pyftsubset` o servicios online) · **Impacto:** Alto.

### 6.2 No hay `preload` de fuentes críticas

- **Evidencia.** `index.html` no contiene `<link rel="preload" as="font" type="font/woff2" crossorigin>` para Outfit/Figtree.
- **Beneficios.** Reduce FOUT/CLS de tipografía display, especialmente en `app-page-header` y `headline-lg`. Se sugiere preload solo del peso 400/600 más usados, no de todos.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 6.3 Toggles de clases con 6+ `[class.xxx]` por elemento

- **Evidencia.** `reminder-preferences-card.html` (botones de día) y `toggle.html` aplican 4–6 `[class.bg-*]`/`[class.hover:*]` condicionales.
- **Por qué es discutible.** No es bloqueante, pero contamina el HTML y dificulta el diff visual. Un `[class]="dayBtnClass($index)"` derivado de `computed` resulta más legible y rompe la tendencia a duplicar las clases entre componentes.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 6.4 Tooltipo de `prefers-reduced-motion` duplicado

- **Evidencia.** `animations.css` aplica `.reduce-animations `\* y, además, `@media (prefers-reduced-motion: reduce)` con la misma regla. `ThemeService.apply()` consulta `settings.reduceAnimations()` y `app.config.ts` salta la view transition si la clase está puesta.
- **Por qué es discutible.** El media query es por preferencia del SO; la clase es por preferencia explícita en app. **Bien:** ambos son ortogonales. **Riesgo:** si el usuario no marcó la preferencia pero el SO sí, la app sigue mostrando un toggle “Reducir animaciones” en `off`, lo que confunde. Conviene inicializar `reduceAnimations` con `prefers-reduced-motion` (igual que ya hace `darkMode`).
- **Esfuerzo:** Bajo · **Impacto:** Bajo-Medio (a11y / consistencia).

### 6.5 `Icon.png` de 2 MB en `public/`

- **Evidencia.** `public/Icon.png` pesa 2 077 716 bytes, aparentemente no referenciado.
- **Por qué es un problema.** Lo sirve el host (es un asset estático). Si no se usa, se debería borrar; si se usa como fuente para generar iconos, debería vivir fuera del bundle público (p.ej. `assets-src/`).
- **Esfuerzo:** Bajo · **Impacto:** Bajo (limpieza).

---

## 7. Routing

### 7.1 Wildcard `**` redirige a `/home` (sin página 404)

- **Evidencia.** `app.routes.ts` línea 45: `{ path: '**', redirectTo: 'home' }`.
- **Por qué es un problema.** Para SEO y experiencia: cualquier URL inválida produce HTTP 200 con redirección, lo que Google trata como soft-404 y Search Console alerta. Para UX, el usuario que comparte una URL rota llega a “Inicio” sin saber qué pasó.
- **Beneficios.** Una página `not-found` con `<meta name="robots" content="noindex">` y `Title: "404 — Página no encontrada"` mejora la indexación correcta y la UX.
- **Esfuerzo:** Bajo · **Impacto:** Bajo-Medio.

### 7.2 `TAB_PATHS` se deriva con un filtro frágil

- **Evidencia.** `app.routes.ts` líneas 48-55: `routes.filter(r => typeof r.path === 'string' && !r.path.includes('/') && r.canActivate?.includes(requiresOnboarding))`.
- **Por qué es discutible.** Está fuertemente acoplado a la estructura actual (rutas planas, todas con `requiresOnboarding`). Si se introduce un nivel `children`, esto se rompe silenciosamente y `TAB_ORDER` queda vacío → ninguna view transition `slide-right/left`. Mejor declarar `TAB_PATHS = ['home','routine','history','settings'] as const` explícitamente.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 7.3 No se usan `Resolver`s

- **Evidencia.** Carga inicial vive en `provideAppInitializer` (blocking para la app completa). Profile/sessions/durations se cargan en paralelo, y la primera vista (`/home`) ya tiene datos. **Bien.**
- **Discusión.** No es necesario añadir resolvers; el initializer cumple el cometido y evita flashes. Solo señalar que si en el futuro se introducen rutas que dependan de datos no en cache (p.ej. `/routine/:id` con detalle remoto), un resolver es el patrón correcto.
- **Esfuerzo:** N/A · **Impacto:** Direccional.

### 7.4 Initializer bloquea el bootstrap incluso si Supabase está caído

- **Evidencia.** `app.config.ts`: `provideAppInitializer(() => supabase.signInAnonymously().then(…).catch(() => undefined))`. La cadena de `then` no tiene timeout; si la red está muy lenta, la app se queda en blanco hasta que la promesa resuelve.
- **Por qué es un problema.** Aunque hay `.catch` para evitar bloqueo definitivo, no hay tiempo máximo. La PWA puede tardar varios segundos en renderizar la primera tab.
- **Beneficios.** `Promise.race` con un `timeout(2000)` permite arrancar la UI con datos locales y reconciliar después. Alinea con CWV (TTI/LCP).
- **Esfuerzo:** Bajo · **Impacto:** Medio.

---

## 8. Formularios

### 8.1 Sin `FormsModule`, `ReactiveFormsModule` ni Signal Forms

- **Evidencia.** `account-link.ts` (email), `feedback.ts` (textarea), `settings/profile.ts` (nombre) usan `(input)="handler($event)"` con regex inline (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) y mensajes en signals manuales.
- **Por qué es un problema.**
  1. La validación es ad-hoc y no consistente entre formularios.
  2. No hay binding bidireccional declarativo; cada input requiere `[value]` + `(input)`.
  3. Falta accesibilidad: `aria-invalid`, `aria-describedby` apuntando a `#error`, `aria-errormessage`.
  4. La regex de email es demasiado permisiva para algunos correos válidos (RFC 5322 unicode), pero a la vez no usa `type="email"` para validación nativa de submit.
- **Beneficios.** Con Reactive Forms o Signal Forms (Angular 21 estable) se obtienen validadores reutilizables, `markAsTouched`, integración con ARIA y Submit on Enter. Sería un cambio inversión-recompensa razonable dada la cantidad de inputs futuros (feedback, contacto, perfil).
- **Esfuerzo:** Medio · **Impacto:** Medio-Alto.

### 8.2 No hay submit por `Enter` ni `<form>` semántico

- **Evidencia.** `account-link.html`, `feedback.html`: `<button (clicked)="submit()">` fuera de un `<form>`. El usuario no puede enviar con Enter desde el input.
- **Por qué es un problema.** Convención fuerte de usabilidad. Lectores de pantalla tampoco anuncian el contexto de formulario.
- **Beneficios.** Envolver en `<form (ngSubmit)="…">` + `<button type="submit">` cumple expectativa y mejora a11y.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 8.3 Validación de longitud (`feedback`) repite reglas en dos sitios

- **Evidencia.** `feedback.ts`: `canSubmit` valida 10–2000, y `submit()` revalida con strings distintos. Riesgo de divergencia.
- **Beneficios.** Una sola fuente de verdad (`computed validation()`).
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

---

## 9. Accesibilidad (WCAG 2.2)

### 9.1 No hay enlace “Saltar al contenido”

- **Evidencia.** `app.html`: `<main id="main-content">` existe pero no hay `<a class="skip-link" href="#main-content">Saltar al contenido</a>`. El usuario de teclado debe atravesar la nav bar (cuatro tabs) cada vez.
- **Por qué es un problema.** Falla criterio WCAG 2.4.1 “Bypass blocks” en intent.
- **Beneficios.** Skip link con `sr-only focus:not-sr-only` es trivial y crítico para teclado.
- **Esfuerzo:** Bajo · **Impacto:** Medio (a11y, criterio AA).

### 9.2 Texto solo color en estados (calendarios y rutina recomendada)

- **Evidencia.** `routine-tile.html` resalta la rutina recomendada solo con borde `border-primary` y `text-primary` (más `aria-current="true"`). En calendarios, la diferencia “completado vs pendiente” es solo color.
- **Por qué es un problema.** WCAG 1.4.1 (Use of color): no se debe transmitir información solo por color. `aria-current="true"` ayuda en lectores; los videntes con baja distinción cromática pierden el indicador.
- **Beneficios.** Añadir una etiqueta visual mínima (“Recomendada”, badge con ✓) o un icono check garantiza dual coding visual/textual.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 9.3 Foco perdido tras navegación

- **Evidencia.** `app.config.ts` configura `withInMemoryScrolling({ scrollPositionRestoration: 'top' })`, pero no se gestiona el foco al navegar. Tras pulsar “Comenzar rutina” → `/routine/session`, el foco sigue donde estaba (típicamente en el botón inexistente tras unmount).
- **Por qué es un problema.** WCAG 2.4.3 (Focus order) y patrón APG: tras navegación SPA, el foco debe ir al `<h1>` o `<main>` con `tabindex="-1"`. Sin esto, lectores de pantalla y usuarios de teclado pierden la pista.
- **Beneficios.** Una directiva `[focusOnNavigation]` en `<main>` o handler en `NavigationEnd` resuelve. Hacerlo conjunto con view transitions requiere disparar después de la transición.
- **Esfuerzo:** Bajo-Medio · **Impacto:** Medio.

### 9.4 `<main>` carece de `tabindex="-1"` para enfoque programático

- **Evidencia.** `app.html`: `<main id="main-content">`. No tiene `tabindex`.
- **Beneficios.** Necesario para el skip link y el focus management de §9.3.
- **Esfuerzo:** Bajo · **Impacto:** Bajo (apoya §9.1 y §9.3).

### 9.5 Iconos decorativos sin `aria-hidden`

- **Evidencia.** El SVG del logo de Google en `account-link.html` no lleva `aria-hidden="true"`. El SVG de `routine-tile.html` (flecha decorativa) tampoco. Algunos sí lo tienen.
- **Por qué es un problema.** Lectores de pantalla pueden anunciarlos como “gráfico”. WCAG 1.1.1.
- **Beneficios.** Política uniforme: todo SVG sin información agregada lleva `aria-hidden="true"`.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 9.6 `<details>` FAQ con `name="faq"` (acordeón exclusivo)

- **Evidencia.** `faq.html` usa `name="faq"` (cerrar otro al abrir uno). Es feature `details name` (relativamente nueva en Safari/Chrome).
- **Por qué es discutible.** OK semánticamente, pero requiere verificación de fallback en navegadores antiguos. En cualquier caso, el patrón APG de acordeón recomienda anunciar “expanded/collapsed”; `<details>` lo hace nativo, **pero** la animación CSS basada en `interpolate-size: allow-keywords` y `::details-content` solo funciona en Chrome 129+/Safari 18+. Edge cases: en navegadores donde no se interpola, el contenido aparece bruscamente — no rompe pero pierde la animación de “Reducir animaciones”.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 9.7 Modal sin `aria-describedby`

- **Evidencia.** `time-picker.html`: `<div role="dialog" aria-modal="true" aria-labelledby="time-picker-title">`. Falta describir el cuerpo si tuviera mensajes. En `instructions-sheet`, el panel no tiene `aria-labelledby` ni `aria-describedby` confirmados (revisar HTML; no incluido aquí).
- **Beneficios.** Asignar `aria-labelledby` al nombre del ejercicio en el sheet de instrucciones.
- **Esfuerzo:** Bajo · **Impacto:** Bajo-Medio.

### 9.8 Calendario mensual `role="grid"` sin patrón APG completo

- **Evidencia.** `month-calendar.html`: `<div role="grid">` con celdas `role="gridcell"`. Sin `aria-rowcount`, `aria-colcount`, sin navegación por flechas (no es interactivo, solo lectura). El uso de `role="grid"` para algo no navegable puede confundir a lectores.
- **Beneficios.** Para un calendario read-only, `role="table"` o ninguno (estructura semántica `<table>`) es más correcto. Si se mantiene `grid`, hay que cumplir APG (flechas, foco). Si es navegable a futuro, mejor adoptar APG completo.
- **Esfuerzo:** Bajo (si solo se cambia role) / Medio (si se hace navegable) · **Impacto:** Medio (a11y).

### 9.9 Etiqueta abreviada `X` para Miércoles

- **Evidencia.** `progress.model.ts`: `WEEK_LABELS = ['L','M','X','J','V','S','D']`. Convención española válida; pero el header del calendario semanal usa estas letras con `aria-hidden="true"` y el resto de aria-label compone el día completo, así que no es problema. **Sí es problema en** `reminder-preferences-card` que usa `['L','M','X','J','V','S','D']` localmente: bien gestionado con `aria-label="Miércoles, activo"`.
- **Esfuerzo:** N/A · **Impacto:** Bajo (no acción requerida, solo nota de consistencia).

### 9.10 Contraste de color sin verificar

- **Evidencia.** Tokens en `styles.css` (`--color-muted-fg: #5f6b5d` sobre `--color-card: #fcfaf3`) y en oscuro (`--color-muted-fg: #909e8d` sobre `--color-card: #2a2f29`).
- **Por qué es un problema.** Aunque visualmente correctos, conviene auditar con herramienta (Lighthouse / axe) para `text-body-sm text-muted-fg` (13 px), donde APCA/WCAG requiere mayor contraste.
- **Esfuerzo:** Bajo (audit) · **Impacto:** Medio si hay incumplimientos.

---

## 10. SEO

### 10.1 SPA sin SSR/prerender → contenido público mínimo indexable

- **Evidencia.** `seo.constants.ts` marca **todas** las rutas excepto `/onboarding` como `noindex, nofollow`. La raíz `/` redirige a `/home` (noindex) o `/onboarding` (index según onboarding). Sin SSR, los crawlers que no ejecutan JS (Bingbot parcial, redes sociales) no ven nada útil.
- **Por qué es relevante.** Para una app PWA personal puede estar bien; pero si el objetivo es captar usuarios desde Google buscando “app postura España”, conviene **prerender** al menos `/onboarding` (que ya es indexable) y una **landing page** pública con copy SEO, og:image, breadcrumbs, FAQ con schema.
- **Beneficios.** SSR/prerender con `@angular/ssr` o `prerender` estático para rutas marketing. Google Search Central recomienda SSR para SPAs cuando el contenido depende mucho de JS.
- **Inconvenientes.** Tamaño extra de build, configuración de Vercel, cuidado con `localStorage` durante prerender.
- **Esfuerzo:** Alto · **Impacto:** Alto (si SEO es prioridad de negocio); Bajo en caso contrario.

### 10.2 `application/ld+json` duplicado entre `index.html` y `SeoService`

- **Evidencia.** `index.html` línea 47-64 incluye un `WebApplication` schema; `SeoService.updateStructuredData` crea otro con `id="verteae-structured-data"`. No es duplicado exacto (diferente `id`), pero deja **dos** scripts JSON-LD en producción.
- **Por qué es un problema.** Google solo indexa el primero válido para un tipo, pero el resto añade ruido. Validar con Rich Results Test.
- **Beneficios.** Eliminar el estático (`index.html`) y dejar solo el dinámico, o viceversa.
- **Esfuerzo:** Bajo · **Impacto:** Bajo-Medio.

### 10.3 `og:image` referenciada como `/android-chrome-512x512.png`

- **Evidencia.** El asset tiene 15 KB y 512×512. Las recomendaciones (OG/Twitter) son 1200×630 (relación 1.91:1).
- **Por qué es un problema.** Las previews en X/Telegram/Slack se ven cuadradas o recortadas mal. Reduce CTR en compartir.
- **Beneficios.** Generar una `og-image.png` 1200×630 con branding y el claim — afecta marketing.
- **Esfuerzo:** Bajo · **Impacto:** Medio (si se promociona).

### 10.4 Falta `<link rel="manifest">` con scope explícito y `theme_color` por `prefers-color-scheme`

- **Evidencia.** `site.webmanifest` (no leído) y `theme-color` único.
- **Beneficios.** `<meta name="theme-color">` con `media="(prefers-color-scheme: dark)"` permite barra de estado coherente con dark mode.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

---

## 11. Rendimiento (CWV)

### 11.1 Fuentes TTF, sin preload, sin subset (ya tratado en §6.1 y §6.2)

- **Impacto resumen.** Es el cambio con mejor ROI para LCP/CLS.

### 11.2 Bundle inicial: budget muy permisivo

- **Evidencia.** `angular.json`: `initial 600 kB warning / 1 MB error`. Para una PWA mobile-first es alto; Angular 21 + Supabase + RxJS suele caber en 300–400 kB.
- **Beneficios.** Bajar el budget fuerza a vigilar el tamaño en cada PR. Revisar también si `@supabase/supabase-js` se está tree-shaking correctamente (es un SDK que incluye Realtime y Storage; solo se usan Auth + Postgres). Si no, evaluar build modular (`@supabase/auth-js`, `@supabase/postgrest-js`).
- **Esfuerzo:** Bajo (budget) / Medio (split de Supabase) · **Impacto:** Medio.

### 11.3 No se usa `NgOptimizedImage`

- **Evidencia.** Sin imágenes reales en componentes (solo SVG inline) hoy, no aplica. **Pero** los ejercicios tienen `imageUrl?` en el modelo (`exercise.model.ts`) — si se añaden imágenes de ilustración para los ejercicios, será imprescindible `<img ngSrc="…" width height priority …>` para evitar CLS.
- **Esfuerzo:** Bajo · **Impacto:** Direccional (futuro).

### 11.4 `setInterval(…, 1000)` vs precisión de timer

- **Ya tratado en §5.2.**

### 11.5 No hay `preconnect`/`dns-prefetch` a Supabase

- **Evidencia.** `index.html` no añade `<link rel="preconnect" href="https://<ref>.supabase.co">`.
- **Por qué es un problema.** La primera llamada (sign-in anónimo en `provideAppInitializer`) bloquea el bootstrap. Un `preconnect` ahorra varios cientos de ms del primer request (TLS + DNS).
- **Beneficios.** Mejora TTI/LCP en cold start.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 11.6 No se aprovecha route-level prefetch

- **Evidencia.** `loadComponent` lazy en todas las rutas — bien. Pero no se usa `RouterLink` con `preloadingStrategy` ni se configura `withPreloading(QuicklinkStrategy)` o `PreloadAllModules`.
- **Beneficios.** Para una app de 5 tabs, prefetch en idle de todas las rutas hace que las navegaciones internas sean instantáneas. `withPreloading(PreloadAllModules)` es trivial.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 11.7 View transitions con animaciones largas (2.4s en mobile)

- **Evidencia.** `animations.css`: `--vt-duration: 2.4s` para el “theme S-curve sweep”.
- **Por qué es discutible.** Es muy llamativo, pero bloquea la interacción casi 2 segundos durante el cambio. INP se vería penalizado **solo** durante el toggle de tema (no es CWV usual). Si el usuario lo activa varias veces (por preferencia), molesta. Considerar acortar a ~700ms o respetar más fielmente `prefers-reduced-motion` (que ya se hace).
- **Esfuerzo:** Bajo · **Impacto:** Bajo (UX).

---

## 12. Gestión de Errores

### 12.1 Catch silencioso global

- **Evidencia.** `app.config.ts`: `.catch(() => undefined)` en el initializer; `supabase.service.ts`: muchas funciones devuelven `{ error: string | null }` pero **los callers no muestran el error en UI** (ej.: `Onboarding.confirm()` ignora el resultado de `saveProfile`; `SettingsAccountDanger.confirmDelete()` no informa si la nube falló pero ya navegó a `/onboarding`).
- **Por qué es un problema.** El usuario nunca se entera de fallos de sincronización; sus datos quedan solo locales. Y no hay `ErrorHandler` global (Angular tiene `provideBrowserGlobalErrorListeners`, presente, pero no logger ni UI).
- **Beneficios.**
  1. Un **toast/snackbar** mínimo (componente nuevo) para feedback de éxito/error.
  2. Un `ErrorHandler` que envíe a un servicio de telemetría (Sentry, Plausible/PostHog Errors).
  3. Política de retry en escrituras críticas (`saveSession`) con backoff.
- **Inconvenientes.** Requiere diseñar el componente de toast.
- **Esfuerzo:** Medio · **Impacto:** Alto (confiabilidad percibida).

### 12.2 `routine.service.ts` lanza si no encuentra el ejercicio

- **Evidencia.** `getExercise()` en `exercises.data.ts`: `throw new Error(...)`. Si una rutina referencia un id eliminado, la app revienta sin gracia.
- **Por qué es un problema.** Las rutinas y ejercicios están acoplados por strings; un typo o un cambio futuro lo rompe en runtime sin tipo a comprobar.
- **Beneficios.** Tipar `ExerciseId` como `keyof typeof EXERCISES_BY_ID` con un mapa generado, o validar en tests.
- **Esfuerzo:** Bajo · **Impacto:** Bajo-Medio.

### 12.3 `PushService` registra `console.warn` en producción

- **Evidencia.** `push.service.ts`: `console.warn('[PushService] unsubscribe failed:', err)`. Es la única instancia útil de logging.
- **Beneficios.** Centralizar logs en un servicio que respete entorno (`environment.production`) y, eventualmente, telemetría.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

---

## 13. Experiencia de Usuario

### 13.1 Sin estados de carga / skeletons

- **Evidencia.** El initializer espera la promesa pero la primera vista llega sin indicador. Si el `loadProfile` toma 1s y luego `name` cambia, el saludo pasa de “Buenos días” a “Buenos días, X” → micro-FOUT de contenido.
- **Beneficios.** Skeletons en `HomeRoutineCard`, `HomeWeekInsight`, contadores en stats. Acompañados de `aria-busy="true"` y `aria-live`.
- **Esfuerzo:** Medio · **Impacto:** Medio.

### 13.2 Sin estados vacíos diferenciados

- **Evidencia.** Un usuario nuevo sin sesiones ve el calendario semanal y `0 min esta semana`. No hay “Aún no has completado ninguna rutina, ¡empieza hoy!”.
- **Beneficios.** Mensajería empática y CTA contextual aumenta retención.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 13.3 No hay feedback al activar/denegar notificaciones

- **Evidencia.** `SettingsRoutine.onRemindersToggle` llama a `push.requestAndSubscribe()` sin esperar la promesa y sin notificar al usuario. `showPermissionDenied` solo se muestra si `permissionState === 'denied'`, pero no si la request falla por otros motivos (HTTPS, SW no listo).
- **Beneficios.** Un mensaje claro (toast o inline) explicando “Activa las notificaciones en tu navegador para recibir recordatorios” cuando la suscripción falla.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 13.4 No se puede ver una rutina antes de iniciarla

- **Evidencia.** `Routine` (lista) → `routine/session` (que ya arranca cronometrando). No hay preview de ejercicios.
- **Por qué es discutible.** Es decisión de producto, pero los usuarios suelen querer ver el contenido antes de comprometerse.
- **Esfuerzo:** Medio · **Impacto:** Medio (UX, conversión).

### 13.5 Toggle de “Cambiar rutina” parece un link y no aparece subrayado

- **Evidencia.** `routine-card.html`: `<button>` con texto + chevron, sin estilo de link (no underline, no focus ring fuerte). Por contraste, la CTA principal `Comenzar rutina` es muy visible.
- **Beneficios.** Asegurar foco visible (`focus-visible:underline` o focus ring) en estos secundarios.
- **Esfuerzo:** Bajo · **Impacto:** Bajo (a11y/usabilidad).

---

## 14. Internacionalización (i18n)

### 14.1 Todo el texto está hardcoded en español

- **Evidencia.** Cadenas en plantillas, `quote-card.ts` (QUOTES), `faq.html`, `seo.constants.ts`, `routine.model.ts` (`ROUTINE_FOCUS_LABELS`). No hay `@angular/localize` ni `i18n` attributes.
- **Por qué es relevante.** Hoy el alcance es es-ES (lo dice el AGENTS.md y `<html lang="es-ES">`). Pero introducir i18n cuanto antes (aunque solo se compile un locale) baja drásticamente el coste de añadir EN/PT-BR más adelante. El equipo Angular recomienda `@angular/localize` con marcas `i18n` desde el principio.
- **Beneficios.** Si nunca se internacionaliza: ningún coste real, pero las cadenas siguen mezcladas con UI. Si se hace después: refactor masivo de templates.
- **Inconvenientes.** Marcado adicional en cada `<p>`.
- **Esfuerzo:** Alto (full) · **Impacto:** Estratégico (depende del roadmap).

### 14.2 Formateo de fechas hardcodea `'es-ES'`

- **Evidencia.** `home/greeting.ts`, `history/month-calendar.ts`. Quedaría dependiente del `LOCALE_ID` (que hoy no se establece). Aprovechar `inject(LOCALE_ID)` ya prepara terreno para i18n.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

---

## 15. Seguridad

### 15.1 Sin Content-Security-Policy

- **Evidencia.** `vercel.json` (no leído íntegro, pero AGENTS.md confirma que define caché y SPA rewrite). No hay menciones de CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- **Por qué es un problema.** Angular sanitiza interpolaciones, pero el navegador puede aceptar inyecciones desde scripts externos, extensiones, etc. Una CSP estricta (`default-src 'self'; connect-src 'self' https://*.supabase.co; img-src 'self' data:; …`) reduce superficie en caso de XSS futuro.
- **Beneficios.** Mejora de postura de seguridad sin coste runtime. Vercel permite definir headers en `vercel.json`.
- **Inconvenientes.** Hay que listar `connect-src` para Supabase y, si se usa Google OAuth, dominios de Google.
- **Esfuerzo:** Bajo-Medio · **Impacto:** Medio-Alto.

### 15.2 Validación del `email` con regex débil

- **Evidencia.** `account-link.ts`: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`. Mejor delegar al input `type="email"` + `noValidate=false` o a Reactive Forms `Validators.email`.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 15.3 OAuth `redirectTo` construido con `window.location.origin`

- **Evidencia.** `supabase.service.ts`: `linkWithGoogle()`: `redirectTo: \`${window.location.origin}/settings/account`.
- **Por qué es discutible.** Supabase exige whitelist de redirect URLs; aún así, depender de `origin` evita configuración por entorno. **Bien**. Solo verificar que `*.vercel.app` está en la whitelist (AGENTS.md lo confirma).
- **Esfuerzo:** N/A · **Impacto:** Direccional.

### 15.4 Anon key de Supabase visible en cliente

- **Evidencia.** `environment.ts` se inyecta vía `environment.supabaseKey` (anon/publishable).
- **Por qué es correcto.** El modelo de Supabase es exactamente así (la clave anon es pública, la seguridad depende de RLS). **No es un fallo**, pero merece nota: cualquier nueva tabla **debe** tener políticas RLS antes de aparecer en código cliente. Recomiendo un linter o checklist en PR para tablas nuevas (incluir un advisor `lint`).
- **Esfuerzo:** Bajo · **Impacto:** Estratégico.

---

## 16. Calidad General

### 16.1 Tests inexistentes — el único spec está roto

- **Evidencia.** `src/app/app.spec.ts` espera `compiled.querySelector('h1')?.textContent.toContain('Hello, app-correccion-postural')`. Ese H1 no existe; el test fallará. No hay otros `*.spec.ts`.
- **Por qué es un problema.** Confianza nula para refactors. La arquitectura signals-first es **muy** testable.
- **Beneficios.** Tests mínimos en utilidades puras (`calendar.utils`, `exercise.utils`), services (`progress`, `routine`), y un par de smoke tests de componentes. Vitest ya está configurado (`ng test` → Vitest).
- **Esfuerzo:** Medio · **Impacto:** Alto (sostenibilidad).

### 16.2 Comentarios “qué hace el código” innecesarios

- **Evidencia.** `routine.service.ts` línea 25: `/** Routine that best matches the user's goal and preferred workout time. */`. Está bien. Pero en `supabase.service.ts`: secciones decoradas con `─── Auth ───` denotan que el archivo es demasiado grande (síntoma del §1.1).
- **Esfuerzo:** N/A · **Impacto:** Bajo (consistencia de estilo).

### 16.3 Duplicación entre `progress.service.ts` y migración legacy

- **Evidencia.** Branch `if (Array.isArray(data))` mantiene migración desde shape v1 (solo array) a v2 (`{ dates, durations }`). Vive desde hace meses.
- **Beneficios.** Si la base instalada es pequeña/conocida (versión 1.0.7), considerar eliminar la rama o ponerle fecha de retirada (`@deprecated until vX.Y`).
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 16.4 Convención de prefijo de servicios: todos `providedIn: 'root'` (bien) pero algunos tipos privados duplicados

- **Evidencia.** `SaveSessionData` (en `supabase.service.ts`) y `SessionDurationEntry` (en `progress.service.ts`) representan el mismo concepto con nombres distintos.
- **Beneficios.** Mover ambos a `shared/models/session.model.ts` (sería parte del refactor §1.1).
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

### 16.5 Compatibilidad de navegadores con `interpolate-size` / `::details-content`

- **Evidencia.** `animations.css` usa `interpolate-size: allow-keywords`, `content-visibility` y `@starting-style`. Soporte: Chrome 129+ (sep 2024), Safari 18.2 (dic 2024), Firefox aún parcial.
- **Por qué es discutible.** Para una PWA mobile-first donde Safari iOS importa, conviene comprobar fallback. Hoy se degrada visualmente sin transición — aceptable; solo documentar.
- **Esfuerzo:** N/A · **Impacto:** Bajo.

---

## 17. Service Worker / PWA

### 17.1 Listener de updates recarga sin avisar

- **Evidencia.** `app.ts`: `swUpdate.versionUpdates.subscribe(() => window.location.reload())`.
- **Por qué es un problema.** Si el usuario está a medio rellenar el feedback o terminando una sesión, una recarga forzada destruye su input. Mejor mostrar un banner “Hay una nueva versión disponible” y dejar que la acepte.
- **Beneficios.** Cumplir patrón recomendado por Angular (`SwUpdate` doc). Pequeño cambio, gran mejora.
- **Esfuerzo:** Bajo · **Impacto:** Medio.

### 17.2 Sin manejo de `unrecoverable`

- **Evidencia.** No se suscribe a `SwUpdate.unrecoverable`. Si el SW entra en estado roto, el usuario no se entera.
- **Beneficios.** Manejar mostrando un mensaje y `window.location.reload()` con confirmación.
- **Esfuerzo:** Bajo · **Impacto:** Bajo.

---

## 18. Diagrama de Impacto / Esfuerzo (resumen)

| Categoría    | Hallazgo                                       | Esfuerzo | Impacto       |
| ------------ | ---------------------------------------------- | -------- | ------------- |
| Rendimiento  | Fuentes TTF → WOFF2 + subset                   | B        | **A**         |
| Rendimiento  | `preconnect` Supabase + preload fuentes        | B        | **M**         |
| Rendimiento  | `withPreloading(PreloadAllModules)`            | B        | **M**         |
| Rendimiento  | Bajar budget inicial y revisar split Supabase  | B/M      | M             |
| Errores      | Toast/snackbar global + ErrorHandler           | M        | **A**         |
| Errores      | Mostrar errores Supabase en UI                 | B        | M             |
| A11y         | Skip link + focus management post-navegación   | B/M      | **M**         |
| A11y         | Estados solo color (calendarios/recomendada)   | B        | M             |
| A11y         | `role="grid"` calendar revisión                | B/M      | M             |
| UX           | Skeletons / estados vacíos                     | M        | M             |
| UX           | Aviso de update SW sin reload automático       | B        | M             |
| UX           | `now` signal estable (greeting/quote/calendar) | B        | M             |
| Arquitectura | Dividir `SupabaseService`                      | M        | M/A           |
| Arquitectura | Eliminar/justificar `RoutineDataService`       | B        | B             |
| Componentes  | Refactor `nav-bar` a data-driven               | B        | M             |
| Componentes  | `app-button` con projection                    | M        | M             |
| Componentes  | Calendarios unificados (`<app-calendar-day>`)  | B/M      | M             |
| Componentes  | Diálogos a directiva/dialog nativo             | M        | M             |
| Formularios  | Reactive/Signal Forms + `<form>` + Enter       | M        | M/A           |
| TypeScript   | Validación runtime de `ProfileData`            | B        | M             |
| TypeScript   | Eliminar magic strings de rutas                | B        | B/M           |
| Signals      | OnPush + roadmap zoneless                      | M        | M             |
| Signals      | `exercise-timer` drift-free (Date.now)         | B        | M             |
| Signals      | `resource()` para datos remotos                | M        | M             |
| SEO          | SSR/prerender para landing/onboarding          | A        | A (si aplica) |
| SEO          | Quitar duplicado JSON-LD                       | B        | B/M           |
| SEO          | 404 dedicada en vez de redirect                | B        | B/M           |
| Seguridad    | CSP + cabeceras en `vercel.json`               | B/M      | M/A           |
| i18n         | `@angular/localize` desde ahora                | A        | Estratégico   |
| Calidad      | Resucitar y crecer tests                       | M        | A             |

---

## Quick Wins (alto impacto, bajo esfuerzo)

1. **Migrar fuentes a WOFF2** + añadir `<link rel="preload">` para Outfit Regular/SemiBold y Figtree Regular. Reducción de ~60-70% en bytes de fuentes y mejora directa de LCP. (§6.1, §6.2)
2. `<link rel="preconnect">` **a Supabase** en `index.html` (acorta el sign-in anónimo del bootstrap). (§11.5)
3. **Habilitar** `withPreloading(PreloadAllModules)` — navegaciones internas instantáneas. (§11.6)
4. **Skip link “Saltar al contenido”** + `tabindex="-1"` en `<main>` y focus management tras `NavigationEnd`. (§9.1, §9.3, §9.4)
5. **Toast de actualización del SW** en lugar del `window.location.reload()` automático. (§17.1)
6. **Eliminar el** `app.spec.ts` **roto** (o reescribirlo correctamente) y añadir tests a `calendar.utils`/`exercise.utils`/`progress.service`. (§16.1)
7. **Reemplazar** `console.warn` **+ catches silenciosos** por un `ErrorHandler` mínimo y mostrar errores de `Supabase` retornados en `account-link`, `feedback`, `account-danger`. (§12.1)
8. **Borrar** `public/Icon.png` **(2 MB)** si no se usa, o moverlo fuera del bundle. (§6.5)
9. `<form>` **semántico +** `type="submit"` **+ submit por Enter** en `feedback` y `account-link`. (§8.2)
10. `aria-hidden="true"` **uniforme** en todos los SVG decorativos. (§9.5)
11. `now` **signal compartido y actualizado** (greeting, quote, calendarios). (§2.8)
12. **Inicializar** `reduceAnimations` **con** `prefers-reduced-motion` para que el SO se respete por defecto. (§6.4)

## Mejoras Estratégicas (mayor esfuerzo, mayor valor a medio-largo plazo)

1. **Dividir** `SupabaseService` en repositorios por dominio (`AuthService`, `ProfileRepository`, `SessionRepository`, `SuggestionsService`, `PushSubscriptionRepository`) y aplicar validación runtime sobre payloads. Habilita testing, observabilidad y futuros cambios de backend. (§1.1, §3.1)
2. **Adoptar Signal Forms o Reactive Forms** para todos los inputs, con validadores reutilizables, ARIA y submit nativo. Hoy el patrón ad-hoc genera deuda en cada nueva pantalla. (§8.1)
3. **Sistema de feedback consistente (toast + Error UI)** con telemetría opcional. Convertir errores de Supabase en información accionable y registrar incidencias. (§12.1, §13.3)
4. **Roadmap a Zoneless + OnPush por defecto** acompañado del uso de `resource()`/`linkedSignal` para estado remoto. Mejora rendimiento y madurez técnica. (§5.1, §5.3)
5. **Refactor de componentes presentacionales reutilizables** (`<app-calendar-day>`, `<app-button>` con projection, directiva `[appDialog]`, nav-bar data-driven). Reduce duplicación y deja una base de componentes “Verteae” reutilizable. (§2.1, §2.3, §2.4, §2.6)
6. **SSR/Prerender para landing y** `/onboarding` con `@angular/ssr`, dejando el resto SPA. Mejora SEO real y previews sociales. Solo si captar tráfico desde Google es prioridad. (§10.1, §10.3)
7. **Internacionalización con** `@angular/localize` desde ahora, aunque solo se compile es-ES. Evita un refactor masivo cuando llegue EN/PT-BR. Combinable con extraer contenido (FAQ, citas, descripciones de rutinas) a archivos de datos. (§14.1, §3.4)
8. **Política de seguridad de cabeceras** (CSP, Permissions-Policy, Referrer-Policy) en `vercel.json`, alineada con dominios de Supabase y Google OAuth. (§15.1)
9. **Cobertura de tests con Vitest** para utilidades, servicios y los componentes críticos del flujo de sesión (`exercise-stepper`, `exercise-timer`). Pre-requisito para los refactors anteriores. (§16.1)

---

### Observaciones que dependen del contexto de negocio

- **SEO/SSR (§10.1)** solo aporta valor real si se busca tráfico orgánico. Si la app crece por marketing directo (App Store-like, redes), no es prioritario.
- **Internacionalización (§14)** es coste evitable mientras el público sea España. La inversión solo se justifica si el roadmap contempla expansión.
- **Vista previa de rutina antes de iniciarla (§13.4)** es decisión producto; afecta conversión “ver → empezar”.
- **División de** `SupabaseService` **(§1.1)** vale la pena solo si se anticipan más features de backend; con la huella actual es opcional pero recomendable.
