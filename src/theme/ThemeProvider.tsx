import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { applyTheme } from "./apply-theme";
import { PUBLIC_THEME_ID } from "./constants";
import type { TenantBranding, ThemePresetId } from "./types";

interface ThemeContextValue {
  presetId: ThemePresetId;
  branding: TenantBranding | null;
  setPresetId: (presetId: ThemePresetId) => void;
  setBranding: (branding: TenantBranding) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [presetId, setPresetIdState] = useState<ThemePresetId>(PUBLIC_THEME_ID);
  const [branding, setBrandingState] = useState<TenantBranding | null>(null);

  const setPresetId = useCallback((nextPresetId: ThemePresetId) => {
    setPresetIdState(nextPresetId);
    applyTheme({ presetId: nextPresetId });
  }, []);

  const setBranding = useCallback((nextBranding: TenantBranding) => {
    setBrandingState(nextBranding);
    setPresetIdState(nextBranding.themePresetId);
    applyTheme({
      presetId: nextBranding.themePresetId,
      overrides: nextBranding.primaryColor
        ? { primaryColor: nextBranding.primaryColor }
        : undefined,
    });
  }, []);

  const value = useMemo(
    () => ({ presetId, branding, setPresetId, setBranding }),
    [presetId, branding, setPresetId, setBranding],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTenantTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTenantTheme deve ser usado dentro de ThemeProvider");
  }

  return context;
}
