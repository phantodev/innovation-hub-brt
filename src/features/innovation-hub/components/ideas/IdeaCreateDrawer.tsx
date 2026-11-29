import { Drawer } from "@heroui/react";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { env } from "@/config/env";
import { useDemoStore } from "@/services/adapters/demo/demo-store";
import { runCrudMutation } from "@/lib/crud-toast";
import { ideaService, useInvalidateIdeas } from "@/services/ideaService";

import { useCollaboratorId } from "../../hooks/use-collaborator-id";
import { IhTextAreaField, IhTextField } from "../shared/ih-form-fields";

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-2xl flex-col gap-0 overflow-hidden !p-0";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (ideaId: string) => void;
};

export function IdeaCreateDrawer({ open, onOpenChange, onCreated }: Props) {
  const { t } = useTranslation("innovationHub");
  const collaboratorId = useCollaboratorId();
  const invalidateIdeas = useInvalidateIdeas();
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [problem, setProblem] = useState("");
  const [impact, setImpact] = useState("");
  const [solution, setSolution] = useState("");
  const [beneficiaries, setBeneficiaries] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setProblem("");
    setImpact("");
    setSolution("");
    setBeneficiaries("");
    setError(null);
  }, [open]);

  async function handleSave() {
    const titleTrimmed = title.trim();
    const problemTrimmed = problem.trim();
    const impactTrimmed = impact.trim();
    if (
      titleTrimmed.length < 3 ||
      problemTrimmed.length < 10 ||
      impactTrimmed.length < 5
    ) {
      setError(t("ideas.createDrawer.validation"));
      return;
    }

    let departmentId = "";
    if (env.useMockApi) {
      const departments = useDemoStore.getState().departments;
      departmentId = departments[0]?.id ?? "";
      if (!departmentId) {
        setError(t("ideas.createDrawer.noDepartment"));
        return;
      }
    }

    setSaving(true);
    setError(null);
    const result = await runCrudMutation(t, {
      domain: "ideas",
      action: "created",
      run: () =>
        ideaService.create({
          title: titleTrimmed,
          departmentId: departmentId || "session",
          submitterUserId: collaboratorId,
          problem: problemTrimmed,
          impact: impactTrimmed,
          solution: solution.trim() || undefined,
          beneficiaries: beneficiaries.trim() || undefined,
          status: "DRAFT",
        }),
      onSuccess: async (created) => {
        if (!env.useMockApi) {
          invalidateIdeas();
        }
        onOpenChange(false);
        onCreated?.(created.id);
      },
    });
    setSaving(false);
    if (!result.ok) return;
  }

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className={DIALOG_CLASS} aria-label={t("ideas.createDrawer.title")}>
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {t("ideas.createDrawer.title")}
                  </Drawer.Heading>
                  <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideas.createDrawer.subtitle")}</p>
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
                {error ? (
                  <p className="rounded-lg border border-[var(--ih-amber)] bg-[var(--ih-amber-soft)] px-3 py-2 text-xs font-semibold text-[var(--ih-text)]">
                    {error}
                  </p>
                ) : null}
                <IhTextField label={t("form.title")} value={title} onChange={setTitle} autoFocus />
                <IhTextAreaField
                  label={t("form.problem")}
                  value={problem}
                  onChange={setProblem}
                  rows={6}
                  className="min-h-[9rem]"
                />
                <IhTextAreaField
                  label={t("form.impact")}
                  value={impact}
                  onChange={setImpact}
                  rows={5}
                  className="min-h-[7rem]"
                />
                <IhTextAreaField
                  label={t("form.solution")}
                  value={solution}
                  onChange={setSolution}
                  rows={6}
                  className="min-h-[9rem]"
                />
                <IhTextAreaField
                  label={t("form.beneficiaries")}
                  value={beneficiaries}
                  onChange={setBeneficiaries}
                  rows={5}
                  className="min-h-[7rem]"
                />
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
                disabled={saving}
                onClick={() => void handleSave()}
              >
                <Save className="size-4" aria-hidden />
                {saving ? t("ideas.createDrawer.saving") : t("ideas.createDrawer.save")}
              </button>
            </div>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}