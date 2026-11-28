export type ColorMode = "light" | "dark";

export const COLOR_MODE_STORAGE_KEY = "brt-color-mode";

const DEFAULT_COLOR_MODE: ColorMode = "dark";

export function getStoredColorMode(): ColorMode {
  if (typeof window === "undefined") {
    return DEFAULT_COLOR_MODE;
  }

  try {
    const stored = localStorage.getItem(COLOR_MODE_STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    /* ignore */
  }

  return DEFAULT_COLOR_MODE;
}

export function readColorModeFromDocument(): ColorMode {
  if (typeof document === "undefined") {
    return DEFAULT_COLOR_MODE;
  }

  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

export function applyColorMode(mode: ColorMode): void {
  const root = document.documentElement;
  root.classList.toggle("light", mode === "light");
  root.classList.toggle("dark", mode === "dark");
}

export function persistColorMode(mode: ColorMode): void {
  try {
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode);
  } catch {
    /* ignore */
  }
}

export function setColorMode(mode: ColorMode): void {
  applyColorMode(mode);
  persistColorMode(mode);
}