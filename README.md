# Alba · Tus hábitos, día a día

App privada de hábitos (una sola persona) con forma de web instalable. Los
datos se guardan **solo en tu dispositivo**, en el navegador; no hay cuentas,
servidores ni base de datos. El sol sube a medida que cumples lo del día.

**Enlace:** https://alba-nine-phi.vercel.app  
(ábrelo en el móvil o en el ordenador; cada dispositivo guarda sus propios datos)

## Estado

- **Etapas 0 a 2 · Base, hábitos y progreso** ✅ (rediseñadas en diciembre de
  2026)
  - Tres tipos de hábito: contar hasta una meta, hacer una vez y evitar.
  - Unidad propia, metas con decimales, 89 iconos con buscador y 12 colores.
  - **Hoy**: qué falta, los últimos siete días y la lista para registrar. Se
    puede elegir un día pasado para verlo o corregirlo. En escritorio, también
    el mes.
  - **Detalle de un hábito**: sumar o restar, rachas y su mes.
  - **Progreso**: calendario por meses, racha actual y mejor racha, qué días de
    la semana van mejor y cumplimiento por hábito en 30 días. Hoy no cuenta en
    las medias.
  - **Ajustes**: apariencia, hábitos y su orden, y copia de seguridad.
  - Cambiar la meta, el tipo o los días vale desde hoy: los días anteriores se
    quedan como estaban.
  - **Pausar y archivar** desde el detalle, sin perder historial ni racha.
  - Registrar, añadir, pausar, archivar y borrar se pueden deshacer desde el
    aviso.
- **Etapa 3 · Avisos según tus datos** — pendiente: avisos útiles a partir de
  tus registros.
- **Etapa 4 · Instalar como app (PWA) y sin conexión** — en curso: ya se puede
  añadir a la pantalla de inicio, con su icono y su pantalla de carga. Falta
  que abra sin internet.
- **Etapa 5 · Pulido y extras** — pendiente.

La dirección visual y las reglas de diseño están en [`DESIGN.md`](./DESIGN.md).

## Dónde viven tus datos

- Se guardan en `localStorage` con la clave `alba-data`, como
  `{ version: 1, habits, entries }`, en el navegador donde uses Alba.
- Cada hábito puede llevar además `past` (reglas anteriores, con la fecha hasta
  la que valieron), `breaks` (pausas) y `archived`. Son opcionales: los datos
  de antes se leen igual.
- No se envían a ningún servidor. Si borras los datos del navegador, se
  pierden; por eso existe **Exportar copia** en Ajustes → Copia de seguridad.
- La copia exportada se llama `alba-copia-AAAA-MM-DD.json` y lleva
  `{ app: "alba", version: 1, exportedAt, habits, entries }`.
- Para pasarla a otro dispositivo: exporta en el viejo e importa en el nuevo.
  Al importar se comprueba el archivo antes de tocar nada; si no es una copia
  de Alba, avisa y no cambia tus datos.
- Si los datos guardados se dañan, Alba no los sobrescribe: lo explica y
  ofrece importar una copia o empezar de cero.

## Cómo funcionar en local

```bash
npm install
npm run dev
```

Abrir http://localhost:3000

Otros comandos:

```bash
npm run lint       # revisión de código
npm run typecheck  # revisión de tipos
npm test           # pruebas del historial, las pausas y las copias
npm run build      # compilación de producción
```

## Estructura

```
src/
  app/            rutas (Hoy, Progreso, Ajustes), estilos globales, icono
  components/
    shell/        barra, avisos y pantalla de datos ilegibles
    today/        cielo, filas de hábitos y primer día
    progress/     calendario, rachas y días de la semana
    settings/     apariencia, hábitos y copias
    sheets/       detalle y formulario de hábito
    ui/           piezas comunes: iconos, días, mes, selector, alerta
  lib/            datos, estadísticas, fechas, copias, tema y vidrio
  styles/         tokens del diseñador y estilos por pantalla
```

## Claves y secretos

Alba no necesita claves: no hay cuentas ni servicios externos. Si en el
futuro hiciera falta alguna, iría en `.env.local`, que git ignora. Nunca se
escriben claves ni contraseñas en el código.
