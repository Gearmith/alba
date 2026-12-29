/**
 * Refracción del vidrio en Chrome y Edge (alba-vidrio.js del diseñador).
 * Cada pieza lleva `data-lente` con su desenfoque en píxeles. En los demás
 * navegadores no hace nada: queda el vidrio de tokens.css.
 */
const NS = "http://www.w3.org/2000/svg";
const EDGE = 22;
const SCALE = 44;

function svgNode(name: string, attributes: Record<string, string | number>) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) {
    node.setAttribute(key, String(value));
  }
  return node;
}

/** Mapa de desplazamiento: neutro en el centro, curvo en el borde. */
function lensMap(width: number, height: number): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const map = context.createImageData(width, height);
  const radius = height / 2;
  const band = Math.min(EDGE, radius);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - Math.max(radius, Math.min(width - radius, x + 0.5));
      const dy = y + 0.5 - radius;
      const distance = Math.hypot(dx, dy) || 1;
      const strength =
        Math.max(0, Math.min(1, 1 - (radius - distance) / band)) ** 2;
      const i = (y * width + x) * 4;
      map.data[i] = 128 - (dx / distance) * strength * 127;
      map.data[i + 1] = 128 - (dy / distance) * strength * 127;
      map.data[i + 2] = 128;
      map.data[i + 3] = 255;
    }
  }
  context.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

function filterBox(): Element {
  const existing = document.querySelector("[data-filtros]");
  if (existing) return existing;
  const box = svgNode("svg", {
    width: 0,
    height: 0,
    "aria-hidden": "true",
    "data-filtros": "",
    style: "position:absolute",
  });
  document.body.append(box);
  return box;
}

let lensCount = 0;

export function mountLens(element: HTMLElement): void {
  if (!/Chrom/.test(navigator.userAgent)) return;
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  const size = `${width}x${height}`;
  if (!width || !height || element.dataset.medida === size) return;

  const href = lensMap(width, height);
  if (!href) return;
  element.dataset.medida = size;

  // Con la imagen ya decodificada el filtro no parpadea al aplicarse.
  const probe = new Image();
  probe.onload = () => {
    if (!element.isConnected || element.dataset.medida !== size) return;
    const id = `lente-${++lensCount}`;
    const filter = svgNode("filter", {
      id,
      x: 0,
      y: 0,
      width,
      height,
      filterUnits: "userSpaceOnUse",
      primitiveUnits: "userSpaceOnUse",
      "color-interpolation-filters": "sRGB",
    });
    filter.append(
      svgNode("feImage", {
        href,
        x: 0,
        y: 0,
        width,
        height,
        preserveAspectRatio: "none",
        result: "mapa",
      }),
      svgNode("feDisplacementMap", {
        in: "SourceGraphic",
        in2: "mapa",
        scale: SCALE,
        xChannelSelector: "R",
        yChannelSelector: "G",
      }),
    );
    filterBox().append(filter);
    if (element.dataset.filtro) {
      document.getElementById(element.dataset.filtro)?.remove();
    }
    element.dataset.filtro = id;
    element.style.backdropFilter = `url(#${id}) blur(${element.dataset.lente ?? 4}px) saturate(1.8)`;
  };
  probe.src = href;
}
