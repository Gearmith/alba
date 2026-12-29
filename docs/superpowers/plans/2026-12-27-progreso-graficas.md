# Etapa 2 · Progreso con gráficas — Plan de implementación

> **Para quien implemente:** ejecutar en este orden. Cada tarea deja algo comprobable.
> El diseño visual vive en `DESIGN.md` (§11 «Progreso»).

**Objetivo:** convertir la pantalla **Progreso** en un resumen honesto y motivador de los datos locales: constancia, racha actual y mejor racha, mapa de las últimas 12 semanas, media por día de la semana y cumplimiento por hábito.

**Arquitectura:** toda la lógica de cálculo va en `src/lib/stats.ts` (funciones puras, sin React ni DOM, reutilizando `alba.ts`). La UI va en `src/components/progress/` con componentes pequeños de responsabilidad única; `ProgresoView` elige el estado (carga, error, sin hábitos, sin registros o panel). Sin librerías de gráficas: SVG/CSS propios, ligeros y accesibles.

**Stack:** Next.js 16, React 19, TypeScript, CSS propio en `src/styles/ui.css` (tokens en `tokens.css`).

**Spec:** `DESIGN.md` §11 y este plan.

## Restricciones globales

- Sin dependencias nuevas. Datos solo de `localStorage["alba-data"]` vía `useAlba()`.
- Fechas siempre en hora local (`dateKey`, `addDays`, `weekdayIndex`), semana de lunes a domingo. «Hoy» nunca cuenta en las medias: las métricas usan días ya cerrados (de ayer hacia atrás).
- El cielo y el cristal no se tocan: todo en tarjetas `.glass`.
- Un solo acento cálido (degradado sol `#ffc65c → #ff8a66 → #ff6f9f`), números grandes en `--font-rounded` con cifras tabulares, nada de colores solos para informar.
- Responsive 390 px y 1440 px; objetivos táctiles ≥ 44 px; foco visible heredado; `prefers-reduced-motion` respetado.
- Textos en español de España, tuteo, sin culpa ni frases vacías.

## Review Focus

1. Hábitos creados hoy o a mitad de semana: no deben aparecer con 0 % en días anteriores a `createdAt` ni contar días no programados.
2. Hoy a medio hacer (1 de 4): no debe hundir las medias ni romper la racha actual; el mapa lo muestra con su progreso y un anillo.
3. Día de descanso general (ningún hábito programado): no cuenta como día fallado ni en la racha ni en las medias; en el mapa es un punto, no un hueco.
4. Un solo día registrado (solo hoy): el panel aparece sin divisiones por cero («—» donde no hay días cerrados).
5. Datos dañados o sin registros: mensajes claros, nunca se sobrescribe nada.

---

### Tarea 1: Lógica de progreso (`src/lib/stats.ts`)

**Archivos:**
- Crear: `src/lib/stats.ts`
- Modificar: `src/lib/alba.ts` (exportar `computeStreak`)
- Verificar: `npm run typecheck`

**Interfaces (se exportan desde `src/lib/stats.ts`):**
- `export type RangeStats = { days: number; scheduledDays: number; completedDays: number; averageRatio: number | null; fullWindow: boolean }`
- `export function rangeStats(data: AlbaData, today: Date, days: number): RangeStats`
  - Recorre `i = days … 1`, `date = addDays(today, -i)`, usa `dayStats`. Ignora días sin hábitos. `fullWindow` = existe algún hábito con `habitStartKey <= dateKey(addDays(today, -days))`.
- `export type WeekdayStat = { weekday: number; letter: string; name: string; average: number | null; days: number }`
- `export function weekdayStats(data: AlbaData, today: Date, days: number): WeekdayStat[]` (7 elementos, 0 = lunes).
- `export function weekdayInsight(stats: WeekdayStat[]): string | null`
  - Si hay ≥ 10 días programados en total y al menos 2 días en el mejor y en el peor día con diferencia ≥ 0,15: `Tu mejor día es el {mejor}; el que más te cuesta, el {peor}.` (nombres en minúscula).
  - Si no, si hay ≥ 10 días y la media ponderada ≥ 0,75: `Te mantienes bastante constante todos los días.`
  - En otro caso `null`.
- `export type HabitStat = { habit: Habit; scheduled: number; completed: number; ratio: number | null }`
- `export function habitStats(data: AlbaData, today: Date, days: number): HabitStat[]` (mismo orden que `data.habits`; solo días anteriores a hoy, posteriores o iguales a `habitStartKey` y en `habit.weekdays`; completo = `habitValue >= habit.goal`).
- `export type HeatDay = { key: string; date: Date; weekday: number; isToday: boolean; future: boolean; state: "empty" | "rest" | "day"; ratio: number; complete: boolean }`
- `export type HeatWeek = { days: HeatDay[]; label: string; scheduled: number; completed: number; partial: number }`
- `export function heatmapWeeks(data: AlbaData, today: Date, weeks = 12): HeatWeek[]`
  - Devuelve de la semana más antigua a la actual (la actual contiene hoy). Columnas de lunes a domingo. `future` = `key > hoy`; `state: "empty"` si es futura o anterior al inicio ehaustivo (`earliestKey`); `"rest"` si `stats.total === 0`; `"day"` en el resto (con `ratio` y `complete`). `label` = `Semana del {d mmm} al {d mmm}` con `Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" })` aplicado al lunes y al domingo. `partial` = días `"day"` con `0 < ratio < 1`; `scheduled` = días `"day"`; `completed` = días completos.
- `export function bestStreak(data: AlbaData, today: Date): number`
  - Recorre desde el inicio más antiguo (máximo 3660 días atrás) hasta hoy; día de descanso no corta; hoy incompleto tampoco corta (se salta); día programado incompleto distinto de hoy reinicia. Devuelve el máximo.
- `export function constancySentence(stats: RangeStats): string`
  - `averageRatio === null` → `Todavía no hay días cerrados. En cuanto termine tu primer día, aquí verás tu constancia.`
  - Si no → `Cumpliste el ${Math.round(averageRatio * 100)} % de lo que te propusiste.`

**Pasos:**
- [ ] Exportar `computeStreak` en `alba.ts` (`export function computeStreak`).
- [ ] Implementar `src/lib/stats.ts` con las firmas anteriores.
- [ ] `npm run typecheck` y `npm run lint` sin errores.

### Tarea 2: Componentes y pantalla Progreso

**Archivos:**
- Crear: `src/components/progress/ProgresoView.tsx`, `SummaryStats.tsx`, `Heatmap.tsx`, `WeekdayBars.tsx`, `HabitProgressList.tsx`
- Modificar: `src/app/progreso/page.tsx`, `src/styles/ui.css`
- Verificar: `npm run lint`, `npm run typecheck`, `npm run build`

**Criterios:**
- `ProgresoView` (`"use client"`): usa `useNow()` y `useAlba()`.
  - Carga (`now === null || status === "loading"`): cabecera + tarjeta `.empty-card` con «Cargando tu progreso…» (`aria-busy`, `role="status"`).
  - Error (`status === "error"`): cabecera + `.empty-card` «No pudimos abrir tus datos», texto con `store.error` + enlace `Ajustes#datos` y botón «Empezar de cero» con `ConfirmDialog` (igual que Hoy).
  - Sin hábitos: «Todavía no hay nada que medir», botón «Crear tu primer hábito» que abre `HabitFormDialog`.
  - Con hábitos pero sin registros (`entries` sin valores): «Tu evolución empieza hoy», enlace «Ir a Hoy» (`/`).
  - Con datos: cabecera + `.progress-grid` con:
    - Hero «Tu constancia» (`.constancy-card glass`): meta «Últimos 30 días» (o «Desde que empezaste» si `!fullWindow`), frase grande (`constancySentence` + `weekdayInsight` si existe) y `Heatmap`.
    - «En resumen» (`SummaryStats`): `<dl>` con Cumplimiento (`%` o «—»), Días completos (`X de Y` o «—»), Racha actual y Mejor racha (`N día(s)`; icono llama si racha > 0).
    - «Por día de la semana» (`WeekdayBars`): 7 barras verticales con % arriba, pista y relleno degradado sol, letra abajo; cada columna `role="img"` con `aria-label` («Lunes: 72 % de media en 4 días» / «sin días»); frase `weekdayInsight` debajo si existe.
    - «Tus hábitos» (`HabitProgressList`): filas con icono tintado 44 px, nombre, «X de Y días» o «Aún sin días cerrados», `%` a la derecha y barra fina con `rgb(var(--tint))`; `aria-hidden` en la barra.
- `Heatmap`: 12 columnas de semanas × 7 filas (L M X J V S D). Cada semana es `role="img"` con `aria-label` («Semana del … al …: X de Y días completos», «sin hábitos programados» o «aún no llega»); celdas `aria-hidden`. Celda `day`: pista + relleno degradado sol con opacidad `0.3 + 0.7 * ratio` (sin relleno si 0); `rest`: punto central; `empty`: invisible; hoy: anillo `var(--ink-2)`. Debajo: nota «Cada cuadro es un día de las últimas 12 semanas; cuanto más lleno, más completaste. Los puntos son días de descanso.»
- `src/app/progreso/page.tsx`: metadatos título «Progreso» y renderiza `<ProgresoView />`.
- CSS en `src/styles/ui.css`, sección «Progreso»: `.progress`, `.progress--solo`, `.progress-grid` (1 columna; ≥ 980 px `grid-template-areas: "hero summary" "habits weekday"` con `grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr)`), `.progress-card`, `.constancy-card` (con brillo radial cálido como `.hero`), `.stat-grid`, `.heatmap*`, `.weekday-bars*`, `.progress-habit*`. Sin `transition: all`. Estados vacíos dentro de `.progress--solo` (máx. 680 px centrado).

### Tarea 3: Documentación

- [ ] `DESIGN.md`: añadir §11 «Progreso (Etapa 2)»; actualizar §6 (descripción de Progreso) y §7 si hace falta.
- [ ] `README.md`: marcar Etapa 2 ✅ con lo que incluye; estructura (`progress/`, `lib/stats.ts`).

### Tarea 4: Pruebas y publicación

- [ ] Prueba Playwright (`stage2_test.py`) contra el build local:
  - Fixture dinámico relativo a hoy: hábito «Beber agua» (8, count, diario, creado hace 40 días), «Leer» (check, solo L/X/V, creado hace 40 días), «No fumar» (avoid, diario, creado hace 10 días), «Estiramientos» (check, diario, creado hoy). Registros: días completos, parciales, día de descanso general (sin ninguno programado) y hoy con progreso parcial.
  - Comprobar: hero y frase, 4 cifras de resumen (incluidas racha actual y mejor racha), 12 columnas y 84 celdas, estado de celdas (día/descanso/futuro/vacío), etiquetas accesibles por semana, % en barras por día, porcentajes por hábito y «Aún sin días cerrados» en el creado hoy, sin huecos antes de `createdAt`.
  - Estados: sin hábitos (abre diálogo de crear), sin registros (enlace a Hoy), datos dañados (enlace a Ajustes, empezar de cero), carga.
  - Móvil 390×844: sin desbordes, objetivos táctiles ≥ 44 px, capturas a pantalla completa y con scroll; modo noche.
  - Errores de consola = 0.
- [ ] Revisar capturas (1440 y 390; día y noche) y corregir.
- [ ] `npm run lint`, `npm run typecheck`, `npm run build`.
- [ ] `npx --yes vercel@latest --prod --yes` y prueba de humo contra la URL publicada (incluidas `/progreso` y rutas existentes).
- [ ] Añadir URL a `README.md` si cambiara; comprobar que no queda ningún servidor local encendido.
