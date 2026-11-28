export type ThemePresetId = "grupobrt-backoffice";

export interface ThemePresetMeta {
  id: ThemePresetId;
  label: string;
  swatch: string;
}

export interface TenantBranding {
  themePresetId: ThemePresetId;
  organizationName?: string;
  logoUrl?: string;
  primaryColor?: string;
}
