import { Drawer } from "@heroui/react";
import { Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { IdeaModuleStatus, RequirementModuleId } from "@/features/innovation-hub/domain/types";
import {
  IDEA_MODULE_STATUS_IDS,
  REQUIREMENT_MODULE_IDS,
} from "@/features/innovation-hub/domain/types";
import { runCrudMutation } from "@/lib/crud-toast";
import { ideaModuleService } from "@/services/ideaModuleService";

import {
  IhSelectField,
  IhTextAreaField,
  IhTextField,
} from "../shared/ih-form-fields";

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-2xl flex-col gap-0 overflow-hidden !p-0";

type Props = {
  ideaId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function pickModuleSlug(
  ideaId: string,
  modules: ReturnType<typeof ideaModuleService.listByIdea>,
): RequirementModuleId {
  const used = new Set(modules.filter((m) => m.ideaId === ideaId).map((m) => m.moduleId));
  const free = REQUIREMENT_MODULE_IDS.find((id) => !used.has(id));
  return free ?? REQUIREMENT_MODULE_IDS[0];
}

export function ModuleCreateDrawer({ ideaId, open, onOpenChange }: Props) {
  const { t } = useTranslation("innovationHub");
  const modules = ideaModuleService.useListByIdea(ideaId);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<IdeaModuleStatus>("IN_DISCOVERY");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const moduleId = useMemo(() => pickModuleSlug(ideaId, modules), [ideaId, modules]);

  const statusOptions = useMemo(
    () =>
      IDEA_MODULE_STATUS_IDS.map((id) => ({
        id,
        label: t(`ideaModules.status.${id}`),
      })),
    [t],
  );

  useEffect(() => {
    if (!open) return;
    setName("");
    setDescription("");
    setStatus("IN_DISCOVERY");
    setError(null);
  }, [open]);

  async function handleSave() {
    if (!name.trim() || !description.trim()) {
      setError(t("ideaModules.create.validation"));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await runCrudMutation(t, {
      domain: "ideaModules",
      action: "created",
      run: async () =>
        ideaModuleService.create({
          ideaId,
          moduleId,
          name: name.trim(),
          description: description.trim(),
          status,
        }),
      onSuccess: () => onOpenChange(false),
    });
    setSaving(false);
    if (!result.ok) return;
  }

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className={DIALOG_CLASS} aria-label={t("ideaModules.create.title")}>
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {t("ideaModules.create.title")}
                  </Drawer.Heading>
                  <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideaModules.create.subtitle")}</p>
                </div>
                <Drawer.CloseTrigger />
              </div>
            </Drawer.Header>

            <Drawer.Body className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface)] px-6 py-5">
              <form
                className="flex flex-col gap-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSave();
                }}
              >
                <IhTextField
                  label={t("ideaModules.columns.name")}
                  value={name}
                  onChange={setName}
                  autoFocus
                />
                <IhTextAreaField
                  label={t("ideaModules.columns.description")}
                  value={description}
                  onChange={setDescription}
                  rows={8}
                  className="min-h-[9rem]"
                />
                <IhSelectField
                  label={t("ideaModules.columns.status")}
                  value={status}
                  onChange={setStatus}
                  options={statusOptions}
                />
                {error ? <p className="text-sm text-rose-600">{error}</p> : null}
              </form>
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
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                onClick={() => {
                  void handleSave();
                }}
                disabled={saving}
              >
                <Save className="size-4" aria-hidden />
                {saving ? t("ideas.createDrawer.saving") : t("ideaModules.create.save")}
              </button>
            </div>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}