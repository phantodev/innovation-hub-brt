import { Drawer } from "@heroui/react";
import { Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { IdeaModule, IdeaModuleStatus } from "@/features/innovation-hub/domain/types";
import { IDEA_MODULE_STATUS_IDS } from "@/features/innovation-hub/domain/types";
import { runCrudMutation } from "@/lib/crud-toast";
import { ideaModuleService, useInvalidateIdeaModules } from "@/services/ideaModuleService";

import {
  IhSelectField,
  IhTextAreaField,
  IhTextField,
} from "../shared/ih-form-fields";

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-2xl flex-col gap-0 overflow-hidden !p-0";

type Props = {
  module: IdeaModule | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ModuleDescriptionEditDrawer({ module, open, onOpenChange }: Props) {
  const { t } = useTranslation("innovationHub");
  const invalidateModules = useInvalidateIdeaModules();
  const [name, setName] = useState(module?.name ?? "");
  const [description, setDescription] = useState(module?.description ?? "");
  const [status, setStatus] = useState<IdeaModuleStatus>(module?.status ?? "IN_DISCOVERY");

  const statusOptions = useMemo(
    () =>
      IDEA_MODULE_STATUS_IDS.map((id) => ({
        id,
        label: t(`ideaModules.status.${id}`),
      })),
    [t],
  );

  useEffect(() => {
    if (!open || !module) return;
    setName(module.name);
    setDescription(module.description);
    setStatus(module.status);
  }, [open, module]);

  async function handleSave() {
    if (!module) return;
    if (!name.trim() || !description.trim()) return;
    const result = await runCrudMutation(t, {
      domain: "ideaModules",
      action: "updated",
      run: async () => {
        await ideaModuleService.update(module.ideaId, module.id, {
          name: name.trim(),
          description: description.trim(),
          status,
        });
        invalidateModules(module.ideaId);
      },
      onSuccess: () => onOpenChange(false),
    });
    if (!result.ok) return;
  }

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog
            className={DIALOG_CLASS}
            aria-label={t("ideaModules.editDrawer.title")}
          >
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {t("ideaModules.editDrawer.title")}
                  </Drawer.Heading>
                  <p className="mt-1 text-xs text-[var(--ih-muted)]">
                    {module
                      ? t("ideaModules.editDrawer.subtitle", { name: module.name })
                      : t("form.notFound")}
                  </p>
                </div>
                <Drawer.CloseTrigger />
              </div>
            </Drawer.Header>

            <Drawer.Body className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface)] px-6 py-5">
              <div className="flex flex-col gap-5">
                <IhTextField label={t("ideaModules.columns.name")} value={name} onChange={setName} />
                <IhTextAreaField
                  label={t("ideaModules.columns.description")}
                  value={description}
                  onChange={setDescription}
                  rows={10}
                  className="min-h-[12rem]"
                />
                <IhSelectField
                  label={t("ideaModules.columns.status")}
                  value={status}
                  onChange={setStatus}
                  options={statusOptions}
                />
              </div>
            </Drawer.Body>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--ih-border)] bg-[var(--surface)] px-6 py-4">
              <button
                type="button"
                className="rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold text-[var(--ih-text)] hover:bg-[var(--ih-panel)]"
                onClick={() => onOpenChange(false)}
              >
                {t("form.cancel")}
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                onClick={() => {
                  void handleSave();
                }}
                disabled={!module}
              >
                <Save className="size-4" aria-hidden />
                {t("ideaModules.editDrawer.save")}
              </button>
            </div>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}