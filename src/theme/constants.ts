import type { ThemePresetId } from "./types";
import { BRT_TOKENS } from "./brt-tokens";

export const PUBLIC_THEME_ID: ThemePresetId = "grupobrt-backoffice";

export const BRAND_PRIMARY_COLOR = BRT_TOKENS.blue;

export const BRAND_ASSETS = {
  /** Mesma foto aérea usada no portfólio / hero do site (flight.webp). */
  loginBrandPanel: "/imgs/login-brt-flight.webp",
  logo: "/imgs/logo-brt.svg",
  avatar: "/imgs/avatar-mock.jpg",
} as const;
