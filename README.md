# Alba · Tus hábitos, día a día

App privada de hábitos (una sola persona) con forma de web instalable. Los
datos se guardan **solo en tu dispositivo**, en el navegador; no hay cuentas,
servidores ni base de datos. El cielo cambia con la hora y el contenido vive
en paneles de cristal.

**Enlace:** https://alba-nine-phi.vercel.app  
(ábrelo en el móvil o en el ordenador; cada dispositivo guarda sus propios datos)

## Estado

- **Etapa 0 · Base y diseño** ✅
  - Proyecto Next.js 16 + TypeScript + Tailwind 4.
  - Cielo vivo (alba, día, atardecer, noche), cristal, modo día y noche.
  - Navegación, pantalla **Hoy**, **Progreso** y **Ajustes**.
- **Etapa 1 · Primera versión que sirve** ✅
  - Hábitos reales de tres tipos: cantidad con meta (vasos, minutos…),
    hecho o no hecho, y evitar.
  - Todo se guarda en el propio navegador (`localStorage`). Al recargar o
    cerrar la app sigue ahí; si abres dos pestañas, se sincronizan.
  - **Hoy**: saludo, aro con el porcentaje del día, frase con lo que falta,
    lista de hábitos para marcar, semana real y racha de días seguidos.
    Si hoy no toca ningún hábito, lo dice y deja descansar.
  - **Ajustes**: crear, editar y borrar hábitos (nombre, tipo, meta, paso,
    unidad, días de la semana, color e icono) y apariencia.
  - **Tus datos**: exportar una copia `.json` e importarla para cambiar de
    móvil o recuperar lo perdido. Importar sustituye los datos actuales
    después de confirmar.
  - Estados de carga, vacío, descanso y datos dañados (nunca se borran solos).
  - Publicada en Vercel: https://alba-nine-phi.vercel.app
- **Etapa 2 · Gráficas** ✅
  - **Progreso** ya es una pantalla real: tu constancia en los últimos 30 días
    con una frase clara, mapa de calor de las últimas 12 semanas (cada cuadro
    es un día; los puntos son días de descanso), cuatro cifras en **En
    resumen** (cumplimiento, días completos, racha actual y mejor racha),
    barras **Por día de la semana** con una frase que dice tu mejor y tu peor
    día, y cumplimiento por hábito en **Tus hábitos**.
  - Solo cuentan días ya cerrados (hoy no hunde las medias) y los hábitos
    cuentan desde su fecha de creación y en sus días. Sin librerías de
    gráficas: dibujos ligeros y accesibles con texto alternativo por semana,
    por día de la semana y por hábito.
  - Estados de carga, error, sin hábitos y sin registros.
- **Etapa 3 · Avisos según tus datos** — pendiente: avisos útiles a partir de
  tus registros.
- **Etapa 4 · Instalar como app (PWA) y sin conexión** — pendiente: añadir a
  la pantalla de inicio y funcionar sin internet.
- **Etapa 5 · Pulido y extras** — pendiente.

La dirección visual y las reglas de diseño están en [`DESIGN.md`](./DESIGN.md).

## Dónde viven tus datos

- Se guardan en `localStorage` con la clave `alba-data`, como
  `{ version: 1, habits, entries }`, en el navegador donde uses Alba.
- No se envían a ningún servidor. Si borras los datos del navegador, se
  pierden; por eso existe **Exportar copia** en Ajustes → Tus datos.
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
npm run build      # compilación de producción
```

## Estructura

```
src/
  app/            rutas (Hoy, Progreso, Ajustes), estilos globales, icono
  components/
    brand/        marca (sol sobre el horizonte)
    shell/        cabecera, navegación de escritorio y móvil, aviso de guardado
    sky/          fondo del cielo
    theme/        apariencia (automático / día / noche)
    today/        saludo, aro, filas de hábitos, semana real
    progress/     tarjetas de Progreso: constancia, mapa, resumen, días y hábitos
    habits/       hojas de crear/editar hábito y confirmación
    settings/     apariencia, tus hábitos y tus datos
  lib/            almacén local, fechas, resumen del día/semana, estadísticas
                  de Progreso (stats.ts), copias y estilos
  styles/         tokens de diseño, cielo e interfaz
```

## Claves y secretos

Alba no necesita claves: no hay cuentas ni servicios externos. Si en el
futuro hiciera falta alguna, iría en `.env.local`, que git ignora. Nunca se
escriben claves ni contraseñas en el código.
