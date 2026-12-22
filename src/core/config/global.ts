import type { LatLngBoundsLiteral } from "leaflet";

export const LOCALE = "es-ES";

export const SUPPORT_EMAIL = "biotablero@humboldt.org.co";

export enum ScreenBreakpoint {
  SM = 640, // tablet vertical
  MD = 768, // tablet horizontal
  LG = 1024,
  XL = 1280, // escritorio
  XL2 = 1536,
} // Breakpoints de pantalla

export const BREAKPOINT_PROFILE_BTN_ON_MENU: number = ScreenBreakpoint.SM;

export const COUNTRY_BOUNDS: LatLngBoundsLiteral = [
  [-4.2317, -79.0297],
  [12.4594, -66.8473],
];

export const GRAPH_ANIMATION_CONFIG = {
  duration: 300,
  // NOTE: EaseInOut Cuadratica
  easing: (t: number) =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
};

export const UNIT_MEGABYTE = 1_000_000;
