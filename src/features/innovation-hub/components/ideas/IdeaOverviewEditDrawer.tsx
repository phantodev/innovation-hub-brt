import { Drawer } from "@heroui/react";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { env } from "@/config/env";
import { runCrudMutation } from "@/lib/crud-toast";
import { ideaService, useInvalidateIdeas } from "@/services/ideaService";
import { useInvalidateOverviewReview } from "@/services/overviewReviewService";

import { IhTextAreaField, IhTextField } from "../shared/ih-form-fields";

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-2xl flex-col gap-0 overflow-hidden !p-0";

type OverviewValues = {
  title: string;
  problem: string;
  impact: string;
  solution?: string;
  beneficiaries?: string;
};

type Props = {
  ideaId: string;
  values: OverviewValues;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function IdeaOverviewEditDrawer({ ideaId, values, open, onOpenChange }: Props) {
  const { t } = useTranslation("innovationHub");
  const [title, setTitle] = useState(values.title);
  const [problem, setProblem] = useState(values.problem);
  const [impact, setImpact] = useState(values.impact);
  const [solution, setSolution] = useState(values.solution ?? "");
  const [beneficiaries, setBeneficiaries] = useState(values.beneficiaries ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const invalidateIdeas = useInvalidateIdeas();
  const invalidateOverviewReview = useInvalidateOverviewReview();

  useEffect(() => {
    if (!open) return;
    setTitle(values.title);
    setProblem(values.problem);
    setImpact(values.impact);
    setSolution(values.solution ?? "");
    setBeneficiaries(values.beneficiaries ?? "");
    setError(null);
  }, [open, values.title, values.problem, values.impact, values.solution, values.beneficiaries]);

  async function handleSave() {
    const titleTrimmed = title.trim();
    if (titleTrimmed.length < 3) {
      setError(t("ideas.editDrawer.validation"));
      return;
    }
    setSaving(true);
    setError(null);
    const result = await runCrudMutation(t, {
      domain: "ideas",
      action: "updated",
      run: () =>
        ideaService.update(ideaId, {
          title: titleTrimmed,
          problem: problem.trim(),
          impact: impact.trim(),
          solution: solution.trim() || undefined,
          beneficiaries: beneficiaries.trim() || undefined,
        }),
      onSuccess: async () => {
        if (!env.useMockApi) {
          invalidateIdeas();
          invalidateOverviewReview(ideaId);
        }
        onOpenChange(false);
      },
    });
    setSaving(false);
    if (!result.ok) return;
  }

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className={DIALOG_CLASS} aria-label={t("ideas.editDrawer.title")}>
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {t("ideas.editDrawer.title")}
                  </Drawer.Heading>
                  <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideas.editDrawer.subtitle")}</p>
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
                {saving ? t("ideas.editDrawer.saving") : t("ideas.editDrawer.save")}
              </button>
            </div>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}