import { useTranslation } from "react-i18next";

import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { privatePaths } from "@/config/private-paths";

export function NotFoundPage() {
  const { t } = useTranslation("common");

  return (
    <section
      role="status"
      className="flex w-full min-h-[calc(100dvh-18rem)] flex-1 flex-col items-center justify-center px-6 py-12 text-center"
    >
      <div className="-mt-24 flex max-w-2xl flex-col items-center">
        <p className="text-[7rem] font-semibold leading-none tracking-tight text-foreground sm:text-[9rem]">
          {t("notFound.code")}
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {t("notFound.title")}
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
          {t("notFound.description")}
        </p>
        <AppLinkButton to={privatePaths.dashboard} variant="primary" size="lg" className="mt-10">
          {t("notFound.home")}
        </AppLinkButton>
      </div>
    </section>
  );
}
