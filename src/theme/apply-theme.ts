import { applyColorMode, getStoredColorMode } from "./color-mode";
import type { ThemePresetId, TenantBranding } from "./types";

interface ApplyThemeOptions {
  presetId: ThemePresetId;
  overrides?: Pick<TenantBranding, "primaryColor">;
}

export function applyTheme({ presetId, overrides }: ApplyThemeOptions): void {
  const root = document.documentElement;

  root.setAttribute("data-theme", presetId);
  applyColorMode(getStoredColorMode());

  if (overrides?.primaryColor) {
    root.style.setProperty("--accent", overrides.primaryColor);
    root.style.setProperty("--link", overrides.primaryColor);
    root.style.setProperty("--focus", overrides.primaryColor);
    return;
  }

  root.style.removeProperty("--accent");
  root.style.removeProperty("--link");
  root.style.removeProperty("--focus");
}

export function applyTenantTheme(branding: TenantBranding): void {
  applyTheme({
    presetId: branding.themePresetId,
    overrides: branding.primaryColor
      ? { primaryColor: branding.primaryColor }
      : undefined,
  });
}
