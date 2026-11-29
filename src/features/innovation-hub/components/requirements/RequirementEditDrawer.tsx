import { Drawer } from "@heroui/react";
import { Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { env } from "@/config/env";
import type { Requirement } from "@/features/innovation-hub/domain/types";
import type { RequirementStatus } from "@/features/innovation-hub/domain/status";
import { REQUIREMENT_MODULE_IDS } from "@/features/innovation-hub/domain/types";
import { runCrudMutation } from "@/lib/crud-toast";
import { ideaModuleService } from "@/services/ideaModuleService";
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
  "DELIVERED",
];

type Props = {
  requirement: Requirement | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function RequirementEditDrawer({ requirement, open, onOpenChange }: Props) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateRequirements();
  const ideaId = requirement?.ideaId ?? "";
  const { modules: ideaModules, isLoading: modulesLoading } =
    ideaModuleService.useModulesState(ideaId);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [module, setModule] = useState<string>("");
  const [category, setCategory] = useState<Requirement["category"]>("FUNCTIONAL");
  const [status, setStatus] = useState<RequirementStatus>("IDENTIFIED");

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
    if (!open || !requirement) return;
    setTitle(requirement.title);
    setSummary(requirement.summary);
    setModule(requirement.module);
    setCategory(requirement.category);
    setStatus(requirement.status);
  }, [open, requirement]);

  async function handleSave() {
    if (!requirement) return;
    if (!title.trim() || !summary.trim()) return;
    const result = await runCrudMutation(t, {
      domain: "requirements",
      action: "updated",
      run: async () => {
        await requirementService.update(requirement.ideaId, requirement.id, {
          title: title.trim(),
          summary: summary.trim(),
          module,
          category,
          status,
        });
        invalidate(requirement.ideaId);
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
            aria-label={t("requirements.editDrawer.title")}
          >
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {t("requirements.editDrawer.title")}
                  </Drawer.Heading>
                  <p className="mt-1 text-xs text-[var(--ih-muted)]">
                    {requirement
                      ? t("requirements.editDrawer.subtitle", { code: requirement.code })
                      : t("form.notFound")}
                  </p>
                </div>
                <Drawer.CloseTrigger />
              </div>
            </Drawer.Header>

            <Drawer.Body className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface)] px-6 py-5">
              <div className="flex flex-col gap-5">
                <IhTextField label={t("requirements.columns.title")} value={title} onChange={setTitle} />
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
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                onClick={() => void handleSave()}
              >
                <Save className="size-4" aria-hidden />
                {t("form.save")}
              </button>
            </div>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}