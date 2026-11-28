import { useTranslation } from "react-i18next";

import { InnovationHubShell } from "@/features/innovation-hub/components/InnovationHubShell";

type InnovationHubPlaceholderPageProps = {
  titleKey: string;
  subtitleKey: string;
};

export function InnovationHubPlaceholderPage({
  titleKey,
  subtitleKey,
}: InnovationHubPlaceholderPageProps) {
  const { t } = useTranslation("innovationHub");

  return (
    <InnovationHubShell className="w-full">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--ih-text)]">{t(titleKey)}</h1>
        <p className="mt-2 text-sm text-[var(--ih-muted)]">{t(subtitleKey)}</p>
      </header>
      <div className="rounded-xl border border-dashed border-[var(--ih-border)] bg-[var(--ih-panel)] px-6 py-16 text-center">
        <p className="text-sm font-medium text-[var(--ih-text)]">{t("placeholder.title")}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ih-muted)]">
          {t("placeholder.body")}
        </p>
      </div>
    </InnovationHubShell>
  );
}