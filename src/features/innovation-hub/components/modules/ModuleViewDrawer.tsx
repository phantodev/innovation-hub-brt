import { Drawer } from "@heroui/react";
import { useTranslation } from "react-i18next";

import type { IdeaModule } from "@/features/innovation-hub/domain/types";

import { IdeaModuleStatusBadge } from "./IdeaModuleStatusBadge";

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-xl flex-col gap-0 overflow-hidden !p-0";

type Props = {
  module: IdeaModule | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ModuleViewDrawer({ module, open, onOpenChange }: Props) {
  const { t } = useTranslation("innovationHub");

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog
            className={DIALOG_CLASS}
            aria-label={t("ideaModules.viewDrawer.title")}
          >
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {module?.name ?? t("ideaModules.viewDrawer.title")}
                  </Drawer.Heading>
                  {module ? (
                    <div className="mt-2">
                      <IdeaModuleStatusBadge status={module.status} />
                    </div>
                  ) : null}
                </div>
                <Drawer.CloseTrigger />
              </div>
            </Drawer.Header>

            <Drawer.Body className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface)] px-6 py-5">
              {module ? (
                <p className="whitespace-pre-wrap text-sm font-normal leading-relaxed text-[var(--ih-text)]">
                  {module.description}
                </p>
              ) : (
                <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
              )}
            </Drawer.Body>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}