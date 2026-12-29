# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Una sola persona: el dueño de la app. La usa a diario en el móvil y en el escritorio, y las dos versiones tienen la misma importancia. Confirmado el 2026-12-29.

## Product Purpose

Registrar hábitos diarios y ver qué falta hoy y cómo han ido los días anteriores.

## Operating Context

- Web publicada en Vercel.
- Los datos viven solo en el navegador de cada dispositivo (`localStorage`). No hay cuentas ni servidor.
- Para pasar datos de un dispositivo a otro se exporta y se importa una copia `.json`.

## Capabilities and Constraints

- Tres tipos de hábito: contar hasta una meta, hacer una vez y evitar.
- La app no limita qué hábitos se pueden crear: el icono y la unidad se pueden elegir libremente. Confirmado el 2026-12-29. El diseño definitivo de ambos llegó ese mismo día.
- Los datos guardados con versiones anteriores se tienen que seguir leyendo sin pérdidas.

## Brand Commitments

- Nombre: Alba.
- Voz: tranquila y directa. Dice qué falta, no regaña. Confirmada el 2026-12-29.
- Idioma de la interfaz: español.

## Referencias

- Entrega del diseñador, diciembre de 2026: pantallas, estados, componentes, guía de estilos, `alba-tokens.css` y `alba-vidrio.js`. Es la referencia visual aprobada, con sus tokens sin cambios.

## Product Principles

1. Dice qué falta, no regaña.
2. El botón dice lo que hace.
3. El error explica qué hacer.
4. Un cambio se puede deshacer; lo que no se puede deshacer se confirma antes.

## Accessibility & Inclusion

- Contraste mínimo de texto 4,5 a 1, de día y de noche.
- Todo lo que se toca mide al menos 44 px.
- Respeta reducir movimiento y reducir transparencia.
