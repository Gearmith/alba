# Alba · Diseño

> Fuente de verdad de la interfaz. Leer antes de tocar cualquier pantalla.
> App privada de hábitos para una sola persona (versión web instalable en móvil y ordenador).

## 1. Idea

**Alba** es un registro de hábitos tranquilo, claro y honesto. No es un panel de
productividad con métricas frías: es un cielo que cambia con el día y unos
cristales donde ves lo que llevas hecho, lo que te falta y lo que te está
costando. El objetivo emocional es **empezar el día con calma y terminarlo con
ganas de volver mañana**.

- **Para quién:** su dueño, en el móvil y en el ordenador. Un solo usuario.
- **Qué debe sentir:** calma, claridad y un empujón amable. Nada de culpa ni de
  ruido.
- **Qué hace especial a Alba:** el cielo vivo (mañana, día, atardecer, noche)
  como fondo del cristal, y un resumen que habla de tus propios datos.

## 2. Dirección visual: «Cielo de mañana»

Se eligió entre tres direcciones (Cielo de mañana, Agua clara y Noche
profunda). Cielo de mañana ganó porque el cristal solo luce cuando hay luz y
color detrás, y porque el cielo que cambia con la hora convierte la app en algo
vivo sin añadir adornos. Noche profunda y Agua clara quedaron descartadas como
temas principales (más fríos o más serios de día).

### Principios

1. **El cielo es el escenario; el cristal, el protagonista.** Paneles
   translúcidos sobre un cielo con luz y color. El contenido va siempre en una
   capa nítida encima.
2. **Una audacia por pantalla.** El aro de progreso cálido (sol) es lo único
   llamativo; lo demás es tranquilo y disciplinado.
3. **Cálido, no genérico.** Nada de morados de moda, tarjetas idénticas,
   mayúsculas con letra espaciada, emojis como iconos ni tipografía Inter.
4. **Táctil y honesto.** Todo control mide al menos 44 px, responde al pulsar,
   tiene foco visible y estados de carga, vacío y error escritos con calma.

## 3. Color

### Cielo (según la hora local)

| Fase   | Horas    | Arriba → abajo                                                       | Luz / orbes                          |
| ------ | -------- | -------------------------------------------------------------------- | ------------------------------------ |
| Alba   | 05–08    | `#7f90ea` `#b7a8f0` `#f6bfd8` `#ffd9b8`                              | sol naciente bottom-derecha, orbes lavanda/melocotón |
| Día    | 08–18    | `#6fb0fb` `#a6d2ff` `#dceeff` `#fff5e6`                              | sol arriba-derecha, orbes blanco/melocotón/azul |
| Tarde  | 18–21    | `#6f7ddc` `#b48fe0` `#ff9fa8` `#ffc98f`                              | sol poniente bottom-izquierda, orbes coral/ciruela |
| Noche  | 21–05    | `#050a1f` `#0a1334` `#17205a` `#2f2560`                              | resplandor de luna frío, orbes azul/violeta, estrellas |

Fondo con grano muy suave (3–5 %) y orbes desenfocados que se mueven muy
despacio (46–64 s). Con `prefers-reduced-motion` no se mueve nada.

### Tinta (texto)

| Token    | Claro     | Oscuro    | Uso                                  |
| -------- | --------- | --------- | ------------------------------------ |
| `--ink`  | `#16203c` | `#f5f7ff` | Títulos y texto principal            |
| `--ink-2`| `#3c4a68` | `#c7d0ef` | Texto secundario (mín. 4.5:1)        |
| `--ink-3`| `#53617f` | `#9aa6cc` | Apoyo breve, siempre ≥ 13 px         |

### Cristal

- Claro: relleno `rgba(255,255,255,.58–.76)`, borde `rgba(255,255,255,.75)`,
  brillo interior superior blanco, sombra azulada suave (`rgba(24,40,92,…)`).
- Oscuro: relleno `rgba(20,26,60,.52–.72)`, borde `rgba(255,255,255,.16)`,
  brillo interior `rgba(255,255,255,.28)`, sombra negra profunda.
- Desenfoque `30px` + saturación `180%`. Sin `backdrop-filter`, o con
  «reducir transparencia», el cristal pasa a fondo casi opaco sin desenfoque.

### Acentos

- **Aro del día (único degradado protagonista):** oro `#ffc65c` → coral
  `#ff8a66` → rosa `#ff6f9f`.
- **Colores de hábito (identidad, no decoración):** azul `#0b7dff`, naranja
  `#ff8f1f`, índigo `#6c63ff`, verde `#2dbf62`, rosa `#ff4f87`, turquesa
  `#12b5a6`, morado `#a45cff`, amarillo `#f5b400`, rojo `#ff453a`.
  Cada uno tiene variante `-ink` para texto/icono sobre claro (≥ 4.5:1) y una
  variante profunda para el estado completado (icono blanco).
- **Semánticos:** positivo `#177e43` / `#5ee08f`, aviso `#9a5b00` / `#ffc266`,
  peligro `#c0392b` / `#ff7b72` (claro / oscuro).

## 4. Tipografía

Letra del sistema de Apple: **SF Pro** en iPhone, iPad y Mac
(`-apple-system, BlinkMacSystemFont, "SF Pro Display/Text"`), con caída a
Segoe UI/Roboto en otros equipos. Cero descargas, aspecto nativo real. Los
números grandes usan `ui-rounded` (SF Pro Rounded) con cifras tabulares.

| Rol            | Tamaño                         | Peso | Detalles                        |
| -------------- | ------------------------------ | ---- | ------------------------------- |
| Saludo (H1)    | `clamp(2.1rem, 1.5rem + 2.4vw, 3.1rem)` | 700 | tracking −0.035em, línea 1.05 |
| Cifra del aro  | 34–40 px                       | 700 | `ui-rounded`, tabular, −0.02em  |
| Título tarjeta | 20–22 px                       | 600 | tracking −0.02em                |
| Nombre hábito  | 16 px                          | 600 | tracking −0.01em                |
| Cuerpo         | 15–16 px                       | 400 | línea 1.45                      |
| Apoyo          | 13–14 px                       | 500 | `--ink-2`                       |
| Micro          | 11–12 px                       | 600 | solo etiquetas de navegación    |

Nada de mayúsculas forzadas ni etiquetas decorativas sobre los títulos.

## 5. Espacio, formas y movimiento

- Escala base 4 px. Pantalla: margen 18–20 px en móvil, 32 px en escritorio;
  ancho máximo de contenido `1040px`.
- Radios: tarjeta grande `32px`, tarjeta `26px`, control `16–18px`, cápsulas
  `999px`. Formas continuas, generosas.
- Movimiento: salida suave `cubic-bezier(.22,1,.36,1)` 260 ms; resorte
  `cubic-bezier(.34,1.56,.64,1)` para confirmaciones; aro 700 ms.
- Pulsar: `scale(.97)`. Entrada de página: un solo gesto breve (opacidad +
  10 px), sin cascadas de animaciones.
- Con `prefers-reduced-motion`, sin movimiento ambiental ni animaciones.

## 6. Estructura y navegación

- **Escritorio (≥ 980 px):** cabecera flotante en cápsula de cristal con marca
  «Alba» a la izquierda, pestañas centradas (Hoy · Progreso · Ajustes) y botón
  redondo de apariencia. Contenido en dos columnas: saludo + lista de hábitos
  (izquierda) y tarjetas de resumen + semana (derecha).
- **Móvil:** marca en cápsula y botón de apariencia arriba; barra inferior
  flotante de cristal con tres pestañas (icono + etiqueta, 44 px mínimo) y
  respeto por el área segura.
- **Hoy:** saludo con fecha → tarjeta «Tu día» con aro y frase concreta de lo
  que falta → lista de hábitos → semana real → nota («Tus datos se guardan
  solo en este dispositivo.»). En escritorio, hábitos a la izquierda y aro +
  semana a la derecha; en móvil, saludo → aro → hábitos → semana → nota.
- **Progreso:** título + frase («Tus rachas, tu constancia y lo que tus días
  dicen de ti.») → tarjeta «Tu constancia» (frase grande y mapa de las últimas
  12 semanas) → «En resumen» (4 cifras) → «Por día de la semana» (7 barras) →
  «Tus hábitos» (cumplimiento por hábito). Ver §11.
- **Ajustes:** apariencia (Automático / Día / Noche), tus hábitos (crear,
  editar, borrar) y tus datos (exportar e importar copia), cada uno en su
  tarjeta de cristal.

## 7. Componentes clave

- **Tarjeta de cristal (`.glass`):** degradado interior leve, borde claro,
  brillo superior de 1 px, sombra amplia y suave. Nunca dos sombras grises
  genéricas iguales para todo.
- **Fila de hábito:** icono en cuadrado redondeado tintado (44 px), nombre,
  estado en palabras («5 de 8 vasos»), barra fina de 4 px; control a la
  derecha: escalón − / + de 44 px para cantidad, círculo de 44 px para
  hecho/no hecho. Al completarse, el icono se llena con el color del hábito
  (degradado al tono profundo) y da un salto pequeño.
- **Aro del día:** 150 px (120 en móvil), trazo 13, extremos redondeados,
  degradado sol, centro con porcentaje y «de tu día».
- **Mini semana:** 7 columnas con barra vertical redondeada y degradado sol;
  hoy destacado con su porcentaje; la racha es una insignia pequeña con llama
  junto al título, nunca un número gigante.
- **Hojas de formulario:** panel de cristal lechoso (en móvil sube desde abajo
  con las esquinas superiores redondeadas); cabecera con título y cierre,
  cuerpo con scroll propio, pie fijo con «Cancelar» y la acción principal.
- **Avisos:** `.notice--danger` (fondo rojizo suave, texto oscuro legible) y
  `.notice--ok` (verde suave); siempre con icono o texto que explique qué
  pasa, nunca solo color. Los botones destructivos usan `--danger-solid` solo
  en la acción final tras confirmar.
- **Botones de icono:** círculo de cristal de 44–48 px con etiqueta accesible.

## 8. Voz

Español de España, cercano y directo, tuteo, frases cortas, sin signos de
exclamación de más y sin frases motivacionales vacías. Se habla de lo que los
datos dicen, con honestidad y sin regañar:

- «Te faltan 3 vasos de agua y 15 minutos de concentración.»
- «Llevas 3 días sin ejercicio. Hoy es buen momento para retomarlo.»
- «Los sábados se te resiste el agua; entre semana lo llevas mejor.»
- Vacíos: «Todavía no hay hábitos. Crea el primero para empezar hoy.»

Los botones dicen exactamente lo que hacen («Crear hábito», «Guardar
cambios»). Los errores explican qué pasó y cómo arreglarlo, sin disculpas
vagas.

## 9. Evitar siempre

- Degradados morados genéricos, tipografía Inter, tarjetas idénticas en
  cuadrícula, emojis como iconos, mayúsculas espaciadas decorativas.
- Texto gris sobre gris o cristal demasiado transparente bajo texto pequeño.
- Animaciones constantes fuera del cielo; confeti o felicitaciones efusivas.
- Controles menores de 44 px o sin foco visible.

## 10. Notas de implementación (fuente de verdad técnica)

- **Cielo:** la capa `.sky` es `position: fixed; inset: 0; z-index: -1`.
  El color de respaldo (`--page-bg`, definido por `[data-sky]`) va **solo en
  `<html>`**. Nunca poner fondo opaco en `<body>`: taparía el cielo. En
  `html` el fondo cubre el área de rebote (overscroll) en iOS.
- **Cabecera:** `.topbar` es pegajosa y lleva un velo difuminado (`.topbar::before`
  con `--topbar-veil` y máscara) para que el contenido que pasa por debajo no
  ensucie la marca ni el botón de apariencia. La barra inferior móvil
  (`.nav-mobile`) usa cristal más opaco (`--glass-bg-strong`) y 36 px de blur.
- **Apariencia:** `auto | light | dark` en `localStorage["alba-appearance"]`.
  `auto` sigue la hora: alba 5–8, día 8–18, atardecer 18–21, noche resto. El
  script del `<head>` en `layout.tsx` replica `src/lib/appearance.ts`: si se
  cambian los tramos, hay que tocar los dos. `night` ⇒ tema oscuro.
- **Clases:** las utilidades de Tailwind v4 no se llevan bien con nombres
  propios que coincidan con ellas (`.ring` añadía una sombra de 1 px al aro).
  El aro se llama `.day-ring`. Evitar nombres como `ring`, `shadow`, `blur`,
  `filter`, `border`, `container`.
- **Foco y pulsación:** anillo `2.5px` (`--focus-ring`: `#084a9e` claro,
  `#9cc7ff` oscuro), offset 3 px; `touch-action: manipulation` en botones y
  enlaces; objetivos táctiles de 44 px como mínimo.
- **Verificación:** `npm run lint`, `npm run typecheck`, `npm run build` y
  capturas con Playwright a 1440 px y 390 px (día, noche, alba, atardecer,
  foco con teclado y scroll).
- **Datos locales (Etapa 1):** todo vive en `localStorage["alba-data"]` como
  `{ version: 1, habits, entries }` (`entries[AAAA-MM-DD][habitId] = valor`).
  Fechas siempre en hora local (`dateKey`), nunca en UTC; la semana empieza
  en lunes (`weekdays`: 0 = lunes … 6 = domingo). Un hábito no cuenta en días
  anteriores a su `createdAt`. La copia exportada añade `app: "alba"` y
  `exportedAt`; al importar se valida todo, se ajustan los valores a la meta y
  se descartan ids desconocidos. `alba-store.ts` es un almacén externo
  (`useSyncExternalStore`): carga al suscribirse, escucha el evento `storage`
  para sincronizar pestañas y si no puede guardar muestra un aviso fijo
  (`.save-notice`) sin perder el cambio en memoria.
- **Estados de Hoy:** carga → vacío (sin hábitos: «Tu día empieza aquí» +
  crear / rellenar con ejemplos) → error (datos dañados; nunca se sobrescriben
  solos: importar o empezar de cero) → descanso (hoy no toca ninguno) →
  normal. En una columna (`.today-solo`) el saludo va arriba (`order: 0`),
  luego la tarjeta (`order: 1`) y la nota (`order: 2`): sin esto las tarjetas
  salían antes del saludo. En móvil el orden de Hoy es saludo → aro → hábitos
  → semana → nota.
- **Hábitos:** tres tipos: `count` (meta diaria, paso por toque, unidad
  singular/plural; el plural se sugiere al escribir el singular mientras no
  se toque a mano), `check` (hecho hoy / aún sin marcar) y `avoid` (evitado
  hoy / aún sin marcar). Meta y paso son enteros ≥ 1; el paso no puede superar
  la meta. Al menos un día de la semana. Editar la meta o el tipo reajusta los
  registros guardados; borrar un hábito borra también sus registros.
- **Hojas y diálogos:** `<dialog>` nativo (`showModal`) con `.habit-dialog`:
  en móvil es hoja inferior (`.sheet__panel` anclada abajo, 28 px arriba);
  desde 640 px es panel centrado de 560 px (440 px en confirmaciones). Fondo
  `--sheet-bg` con blur 40 px, borde `--sheet-border` y sombra profunda. El
  foco entra en el campo Nombre (o en «Cancelar» en confirmaciones); al cerrar
  vuelve al botón que abrió (`useModalDialog`). `html:has(dialog[open])`
  bloquea el scroll de fondo. En `prefers-reduced-transparency` no hay blur.
- **Formulario:** inputs de 16 px (evita zoom en iOS), altura 48 px; el anillo
  de foco es el global (`:focus-visible`, offset 3 px) y no se duplica con el
  borde; los campos inválidos usan borde y anillo `--danger` y `role="alert"`.
  Tipo de hábito: tarjetas horizontales en móvil; desde 560 px son verticales
  (icono, título, ayuda) en tres columnas para que se lean de un vistazo y
  queden alineadas. Días: botones circulares de 44 px L M X J V S D. Color:
  9 muestras de 44 px con anillo de selección. Icono: rejilla de botones de
  44 px tintados con el color elegido.
- **Ajustes:** cada tarjeta es una sección independiente (`.settings-card`)
  con anclas `#habitos` y `#datos` (`scroll-margin-top: 92px`). En «Tus
  hábitos» cada fila muestra icono, nombre, resumen («8 vasos al día · Todos
  los días») y botones de 44 px para editar y borrar; borrar pide confirmación
  indicando que también se pierden sus registros. En «Tus datos»: exportar
  descarga `alba-copia-AAAA-MM-DD.json`; importar lee el archivo, lo valida y
  pide confirmación con el resumen de la copia antes de sustituir nada.
- **Racha y semana:** la semana va de lunes a domingo; el día de hoy enseña su
  porcentaje y los futuros quedan vacíos. La racha cuenta días completos
  seguidos hacia atrás saltando días de descanso; si hoy aún no está completo
  empieza ayer. Solo se muestra la insignia si es mayor que 0.

## 11. Progreso (Etapa 2)

**Idea.** «Tu cielo de las últimas 12 semanas»: cada día es un cuadro de
cristal que se llena con el degradado del sol según lo que completaste. Es el
único elemento llamativo de la pantalla; las cifras y las barras son tranquilas
y disciplinadas. Nada de culpa: se cuenta lo que los datos dicen.

**Qué se mide (siempre en hora local, semana de lunes a domingo).**

- Las medias (constancia, días de la semana y por hábito) miran los **últimos
  30 días cerrados**: de ayer hacia atrás. **Hoy no cuenta** en las medias para
  no castigar un día a medias.
- Los días sin hábitos programados (descanso) no cuentan ni como logro ni como
  fallo; tampoco rompen la racha.
- Un hábito solo cuenta desde su fecha de creación y en sus días de la semana.
- **Racha actual** y **mejor racha** se calculan sobre todo el historial
  (hasta 10 años atrás). La mejor racha no se rompe por un hoy aún incompleto.
- Un día «completo» es aquel en que todos los hábitos programados llegaron a su
  meta. El porcentaje del día pesa cada hábito por igual (igual que el aro de
  Hoy).

**Tarjetas y orden.**

- **Escritorio (≥ 980 px):** dos columnas. Izquierda: «Tu constancia» (arriba)
  y «Por día de la semana» (abajo). Derecha: «En resumen» (arriba) y «Tus
  hábitos» (abajo). La tarjeta «En resumen» se estira a la altura de «Tu
  constancia» y sus cifras quedan centradas; las barras de la semana se apoyan
  abajo. Las dos columnas acaban a la misma altura.
- **Móvil:** una columna en este orden: «Tu constancia» → «En resumen» → «Por
  día de la semana» → «Tus hábitos».
- **Orden en el código:** el DOM sigue el orden de móvil (lectura, foco y
  teclado). En escritorio las tarjetas se colocan con `grid-column`/`grid-row`,
  nunca con `order`.
- **Tu constancia (hero):** título de tarjeta «Tu constancia» + meta «Últimos
  30 días» (o «Desde que empezaste» si los hábitos son más recientes). Frase
  grande (22–26 px, peso 700, `--font-display`): «Cumpliste el 78 % de lo que te
  propusiste.». Sin días cerrados: «Todavía no hay días cerrados. En cuanto
  termine tu primer día, aquí verás tu constancia.». Debajo, el **mapa de 12
  semanas**: 12 columnas
  (semanas) × 7 filas (L M X J V S D). Cuadros redondeados de 5 px; día con
  actividad: pista `--ring-track` + relleno degradado sol con opacidad
  `0.3 + 0.7 × ratio`; día completo: degradado a plena opacidad; día de
  descanso: punto pequeño centrado; futuro o anterior al inicio: invisible;
  hoy: anillo `--ink-2`. Nota al pie: «Cada cuadro es un día de las últimas 12
  semanas; cuanto más lleno, más completaste. Los puntos son días de descanso.».
  Cada semana es `role="img"` con etiqueta «Semana del 1 dic al 7 dic: 4 de 6
  días completos» (o «sin hábitos programados» / «aún no llega»); las celdas
  van `aria-hidden`.
- **En resumen:** `<dl>` en 2×2 dentro de una tarjeta «En resumen». Cifras en
  `--font-rounded`, 24–28 px, peso 700, tabulares; etiqueta en `--ink-2` 13 px.
  - Cumplimiento: `78 %` (media de los días cerrados) o «—».
  - Días completos: `18 de 26` o «—».
  - Racha actual: `5 días` (con llama cálida si es > 0); `0 días` si no hay.
  - Mejor racha: `12 días`.
- **Por día de la semana:** 7 columnas (L…D). Arriba el porcentaje (`72 %` o
  «—»), en medio una pista vertical con relleno degradado sol desde abajo
  (como la mini semana), abajo la letra. En móvil la pista mide 84 px de alto y
  14 px de ancho; en escritorio (≥ 980 px) se estira a lo alto para llenar la
  tarjeta a la altura de «Tus hábitos» (18 px de ancho). Cada columna lleva
  `role="img"` con «Lunes: 72 % de media en 4 días» o «Lunes: sin días». Debajo
  la frase de `weekdayInsight` si existe: con ≥ 10 días cerrados, «Tu mejor día
  es el martes; el que más te cuesta, el sábado.» si la diferencia entre el
  mejor y el peor (con ≥ 2 días cada uno) llega a 15 puntos; si no, «Te
  mantienes bastante constante todos los días.» cuando la media ponderada es
  ≥ 75 %; en otro caso no se muestra nada.
- **Tus hábitos:** una fila por hábito: icono tintado de 44 px (`.habit-icon`),
  nombre, «X de Y días» (o «Aún sin días cerrados»), `%` a la derecha en
  `--ink-2` tabular y barra fina de 4 px con `rgb(var(--tint))` (identidad del
  hábito, como en Hoy). La barra es decorativa (`aria-hidden`); el texto ya da
  el dato.

**Estados (en contenedor centrado de 680 px, como Ajustes).**

1. Carga: «Cargando tu progreso…» (`aria-busy`, `role="status"`).
2. Error de datos: misma tarjeta que Hoy («No pudimos abrir tus datos»), enlace
   a `Ajustes#datos` y «Empezar de cero» con confirmación.
3. Sin hábitos: «Todavía no hay nada que medir» + botón «Crear tu primer
   hábito» (abre la hoja de crear).
4. Con hábitos pero sin ningún registro: «Tu evolución empieza hoy» + enlace
   «Ir a Hoy».
5. Normal: cabecera + rejilla de tarjetas.

**Implementación.** Cálculos puros en `src/lib/stats.ts` (`rangeStats`,
`weekdayStats`, `weekdayInsight`, `habitStats`, `heatmapWeeks`, `bestStreak`,
`constancySentence`) sobre `dayStats`/`habitsForDate` de `alba.ts`. La pantalla
vive en `src/components/progress/` (`ProgresoView`, `SummaryStats`, `Heatmap`,
`WeekdayBars`, `HabitProgressList`). Sin librería de gráficas: CSS y HTML.
Animación: solo la entrada de página común y la transición de opacidad de los
cuadros del mapa (500 ms) cuando cambian los datos; con `prefers-reduced-motion`
se desactiva sola.
