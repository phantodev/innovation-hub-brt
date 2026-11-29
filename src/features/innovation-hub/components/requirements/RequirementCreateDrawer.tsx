import { Drawer } from "@heroui/react";
import { Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { env } from "@/config/env";
import type { RequirementStatus } from "@/features/innovation-hub/domain/status";
import type { Requirement, RequirementModuleId } from "@/features/innovation-hub/domain/types";
import { REQUIREMENT_MODULE_IDS } from "@/features/innovation-hub/domain/types";
import { ideaModuleService } from "@/services/ideaModuleService";
import { runCrudMutation } from "@/lib/crud-toast";
import { requirementService, useInvalidateRequirements } from "@/services/requirementService";

import {
  IhSelectField,
  IhTextAreaField,
  IhTextField,
} from "../shared/ih-form-fields";

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-2xl flex-col gap-0 overflow-hidden !p-0";

const CATEGORY_IDS: Requirement["category"][] = [
  "FUNCTIONAL",
  "NON_FUNCTIONAL",
  "BUSINESS_RULE",
  "INTEGRATION",
];

const STATUS_IDS: RequirementStatus[] = [
  "IDENTIFIED",
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "CONFLICTING",
  "MISSING",
  "SUPERSEDED",
];

type Props = {
  ideaId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function RequirementCreateDrawer({ ideaId, open, onOpenChange }: Props) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateRequirements();
  const { modules: ideaModules, isLoading: modulesLoading } =
    ideaModuleService.useModulesState(ideaId);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [module, setModule] = useState<RequirementModuleId>(REQUIREMENT_MODULE_IDS[0]);
  const [category, setCategory] = useState<Requirement["category"]>("FUNCTIONAL");
  const [status, setStatus] = useState<RequirementStatus>("IDENTIFIED");
  const [error, setError] = useState<string | null>(null);

  const moduleOptions = useMemo(() => {
    if (ideaModules.length > 0) {
      return ideaModules.map((mod) => ({
        id: env.useMockApi ? (mod.moduleId ?? mod.id) : mod.id,
        label: mod.name,
      }));
    }
    return REQUIREMENT_MODULE_IDS.map((id) => ({
      id,
      label: t(`requirements.modules.${id}`),
    }));
  }, [ideaModules, t]);

  const categoryOptions = useMemo(
    () =>
      CATEGORY_IDS.map((id) => ({
        id,
        label: t(`requirements.category.${id}`),
      })),
    [t],
  );

  const statusOptions = useMemo(
    () =>
      STATUS_IDS.map((id) => ({
        id,
        label: t(`requirements.status.${id}`),
      })),
    [t],
  );

  useEffect(() => {
    if (!open) return;
    setCode(requirementService.suggestCode(ideaId));
    setTitle("");
    setSummary("");
    setModule((moduleOptions[0]?.id as RequirementModuleId) ?? REQUIREMENT_MODULE_IDS[0]);
    setCategory("FUNCTIONAL");
    setStatus("IDENTIFIED");
    setError(null);
  }, [open, ideaId, moduleOptions]);

  async function handleSave() {
    if (!title.trim() || !summary.trim()) {
      setError(t("requirements.create.validation"));
      return;
    }
    const result = await runCrudMutation(t, {
      domain: "requirements",
      action: "created",
      run: async () => {
        const created = await requirementService.create({
          ideaId,
          code: code.trim() || undefined,
          title: title.trim(),
          summary: summary.trim(),
          module,
          category,
          status,
        });
        if (!created) throw new Error("create_failed");
        invalidate(ideaId);
      },
      onSuccess: () => onOpenChange(false),
    });
    if (!result.ok) {
      setError(t("requirements.create.failed"));
    }
  }

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className={DIALOG_CLASS} aria-label={t("requirements.create.title")}>
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {t("requirements.create.title")}
                  </Drawer.Heading>
                  <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("requirements.create.subtitle")}</p>
                </div>
                <Drawer.CloseTrigger />
              </div>
            </Drawer.Header>

            <Drawer.Body className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface)] px-6 py-5">
              <form
                className="flex flex-col gap-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSave();
                }}
              >
                <IhTextField
                  label={t("requirements.columns.code")}
                  value={code}
                  onChange={setCode}
                />
                <IhTextField
                  label={t("requirements.columns.title")}
                  value={title}
                  onChange={setTitle}
                  autoFocus
                />
                <IhTextAreaField
                  label={t("requirements.create.summaryLabel")}
                  value={summary}
                  onChange={setSummary}
                  rows={5}
                  className="min-h-[9rem]"
                />
                <IhSelectField
                  label={t("requirements.columns.module")}
                  value={module}
                  onChange={setModule}
                  options={moduleOptions}
                  isDisabled={modulesLoading || moduleOptions.length === 0}
                />
                <IhSelectField
                  label={t("requirements.create.categoryLabel")}
                  value={category}
                  onChange={setCategory}
                  options={categoryOptions}
                />
                <IhSelectField
                  label={t("requirements.columns.status")}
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
                onClick={handleSave}
              >
                <Save className="size-4" aria-hidden />
                {t("requirements.create.save")}
              </button>
            </div>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}