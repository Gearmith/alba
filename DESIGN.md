# Alba · Diseño

Fuente de verdad visual: la entrega del diseñador de diciembre de 2026. Los valores están en `src/styles/tokens.css`, copiados sin cambios de `alba-tokens.css` (solo se enlazó la letra Inter que sirve la app). No cambiar un token sin acordarlo antes.

## Idea

El sol sube a medida que cumples tus hábitos. El cielo pone el color; lo demás se queda neutro.

## Reglas

- **Cielo:** solo en Hoy y en la pantalla de error. El fondo pasa de `--cielo-0` a `--cielo-50` y `--cielo-100` según el avance del día; de noche es `--cielo-noche` con luna y estrellas. Hay una marca en el recorrido por cada hábito.
- **Logo:** el sol de Hoy sobre el horizonte, con el cielo de `--cielo-0`. Un solo dibujo, en `src/lib/brand.ts`; de ahí salen los iconos y la carga. No estaba en la entrega del diseñador.
- **Carga:** en la app instalada, el logo a 112 px sobre `--fondo` hasta que la app responde. Sigue el tema del sistema, como la imagen de inicio de iOS.
- **Vidrio:** solo para lo que flota: barra, botón de nuevo hábito, botones de arriba en las hojas, «Volver a hoy» y avisos. Nunca en filas, calendario, gráficas, botones principales de una hoja ni encima de otro vidrio. En Chrome y Edge, `src/lib/vidrio.ts` añade la refracción.
- **Sol:** `--sol` queda reservado para días completos y barras; `--sol2`, para días a medias.
- **Color de hábito:** doce tonos. Al 10 % de día y al 17 % de noche sirve de fondo para su botón.
- **Iconos:** 89, por tema, en `src/lib/habit-icons.ts`: 24 px con línea de 1,9. El icono sale del nombre hasta que se elige uno a mano; después ya no cambia.
- **Formulario:** todo se puede escribir a mano (unidad, singular, meta y paso, hasta con dos decimales). Los errores aparecen al intentar guardar, debajo de su campo. Un nombre repetido avisa, pero no bloquea.
- **Muchos hábitos:** con más de 8, las marcas del cielo pasan de 7 a 4 px; con más de 24, no se muestran. El orden se cambia en Ajustes.
- **Historial:** cambiar la meta, el tipo, la unidad o los días vale desde hoy; el formulario lo dice al tocarlos. El nombre, el icono y el color cambian en todo.
- **Pausa y archivo:** en el detalle, debajo del mes. Si lo de hoy ya está cumplido, empiezan mañana. En Ajustes, un hábito en pausa sigue en la lista y los archivados van aparte.
- **Letra:** SF en iPhone y Mac, Inter en el resto. La jerarquía sale del tamaño y del peso.
- **Tema:** `data-tema="dia|noche"` en `<html>`. En automático, la noche va de 18:00 a 6:00.
- **Ancho:** menos de 800 px, una columna y barra abajo; desde 800 px, dos columnas, barra arriba y hojas centradas de 460 px.
- **Movimiento:** los tiempos están en los tokens. Con reducir movimiento, el resultado aparece directo.

## Voz

Tranquila y directa. Dice qué falta, no regaña: «Te falta 1 hábito», no «No has cumplido tu meta». El botón dice lo que hace. El error explica qué hacer.

## Diferencias con la entrega

- **Tope:** un hábito no pasa de su meta, igual que en los datos ya guardados.
- **Datos dañados:** la pantalla de error ofrece además «Empezar de cero», con confirmación.
- **Límite:** la meta y el paso llegan a 99999.
- **Importar:** pide confirmación antes de sustituir los datos.

## Archivos

| Qué | Dónde |
| --- | --- |
| Tokens | `src/styles/tokens.css` |
| Piezas comunes | `src/styles/base.css`, `src/components/ui/` |
| Barra, avisos, error, carga | `src/styles/shell.css`, `src/components/shell/` |
| Hoy | `src/styles/today.css`, `src/components/today/` |
| Progreso | `src/styles/progress.css`, `src/components/progress/` |
| Ajustes | `src/styles/settings.css`, `src/components/settings/` |
| Hojas y alertas | `src/styles/sheets.css`, `src/components/sheets/` |
