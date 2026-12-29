/** Fondo de la pantalla de carga: `--fondo` de día y de noche en `tokens.css`. */
export const LAUNCH_BACKGROUND = { light: "#F3F5F9", dark: "#0B1122" } as const;

/** Lado del logo en la pantalla de carga, en px CSS. */
export const LAUNCH_MARK_SIZE = 112;

/**
 * El logo: el sol de Hoy sale sobre el horizonte, con el cielo de `--cielo-0`.
 * Único dibujo de la marca; de aquí salen todos los iconos y la carga.
 * Sin `rounded` llena el cuadrado, para los sistemas que recortan ellos.
 */
export function markSvg(size: number, rounded = true): string {
  const radius = rounded ? 14.5 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><defs><linearGradient id="alba-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C3F78"/><stop offset=".36" stop-color="#44558F"/><stop offset=".6" stop-color="#A98FB0"/><stop offset=".8" stop-color="#F3B48F"/></linearGradient><radialGradient id="alba-halo" cx="32" cy="33" r="29" gradientUnits="userSpaceOnUse"><stop offset=".5" stop-color="#FFE0A0" stop-opacity=".5"/><stop offset="1" stop-color="#FFE0A0" stop-opacity="0"/></radialGradient><clipPath id="alba-forma"><rect width="64" height="64" rx="${radius}"/></clipPath></defs><g clip-path="url(#alba-forma)"><rect width="64" height="64" fill="url(#alba-cielo)"/><circle cx="32" cy="33" r="29" fill="url(#alba-halo)"/><circle cx="32" cy="33" r="15.5" fill="#FFD978"/><ellipse cx="32" cy="82" rx="62" ry="38" fill="#1B2A57"/></g></svg>`;
}

/** Iconos PNG. Los `square` llenan el cuadrado: iOS y Android recortan la forma. */
export const APP_ICONS = [
  { name: "192.png", size: 192, square: false },
  { name: "512.png", size: 512, square: false },
  { name: "maskable-512.png", size: 512, square: true },
  { name: "apple-180.png", size: 180, square: true },
] as const;

/**
 * Pantallas de iPhone: [ancho, alto, densidad]. iOS solo usa una imagen de
 * inicio si coincide exacto; si no, deja la pantalla en blanco.
 */
const IPHONE_SCREENS = [
  [320, 568, 2],
  [375, 667, 2],
  [414, 736, 3],
  [375, 812, 3],
  [414, 896, 2],
  [414, 896, 3],
  [390, 844, 3],
  [428, 926, 3],
  [393, 852, 3],
  [430, 932, 3],
  [402, 874, 3],
  [420, 912, 3],
  [440, 956, 3],
] as const;

export const LAUNCH_SCREENS = IPHONE_SCREENS.flatMap(([width, height, ratio]) =>
  (["light", "dark"] as const).map((theme) => ({
    name: `${width * ratio}x${height * ratio}-${theme}.png`,
    theme,
    width: width * ratio,
    height: height * ratio,
    ratio,
    media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait) and (prefers-color-scheme: ${theme})`,
  })),
);

/** Dónde se guarda la distancia entre el borde de la pantalla y la página. */
export const LAUNCH_INSET_KEY = "alba-launch-inset";

/**
 * Le dice a los estilos dónde centró iOS su imagen de inicio, para que el logo
 * no salte. El alto de la página cambia al arrancar, así que la distancia sale
 * de la vez anterior. Ver `components/shell/Splash.tsx`.
 */
export const LAUNCH_BOOT_SCRIPT = `(function(){if(!navigator.standalone)return;var s=document.documentElement.style;s.setProperty("--screen-height",screen.height+"px");try{var i=localStorage.getItem("${LAUNCH_INSET_KEY}");if(i!==null)s.setProperty("--launch-inset",i+"px")}catch(e){}})();`;
