import { I18nProvider } from "@heroui/react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

function toHeroUiLocale(language: string): string {
  if (language.startsWith("es")) {
    return "es";
  }

  return "pt-BR";
}

export function HeroUiLocaleProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();

  return (
    <I18nProvider locale={toHeroUiLocale(i18n.language)}>{children}</I18nProvider>
  );
}
