import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Save, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router";
import { z } from "zod";

import { innovationPaths } from "@/config/innovation-paths";
import { departmentService } from "@/services/departmentService";
import { ideaService } from "@/services/ideaService";

import {
  IhRhfSelectField,
  IhRhfTextAreaField,
  IhRhfTextField,
} from "../components/shared/ih-form-fields";
import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { PageHeader } from "../components/shared/PageHeader";
import { useCollaboratorId } from "../hooks/use-collaborator-id";

const ideaFormSchema = z.object({
  title: z.string().min(3, "required"),
  departmentId: z.string().min(1, "required"),
  problem: z.string().min(10, "required"),
  impact: z.string().min(5, "required"),
  solution: z.string().optional(),
  beneficiaries: z.string().optional(),
  frequency: z.string().optional(),
  timeSpent: z.string().optional(),
  notes: z.string().optional(),
});

type IdeaFormValues = z.infer<typeof ideaFormSchema>;

export function IdeaFormPage() {
  const { t } = useTranslation("innovationHub");
  const { ideaId } = useParams<{ ideaId?: string }>();
  const isEdit = Boolean(ideaId);
  const navigate = useNavigate();
  const collaboratorId = useCollaboratorId();
  const departments = departmentService.list();
  const existing = ideaId ? ideaService.getById(ideaId) : undefined;
  const [step, setStep] = useState(0);

  const form = useForm<IdeaFormValues>({
    resolver: zodResolver(ideaFormSchema),
    defaultValues: {
      title: "",
      departmentId: departments[0]?.id ?? "",
      problem: "",
      impact: "",
      solution: "",
      beneficiaries: "",
      frequency: "",
      timeSpent: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!ideaId) return;
    const idea = ideaService.getById(ideaId);
    if (!idea) return;
    form.reset({
      title: idea.title,
      departmentId: idea.departmentId,
      problem: idea.problem,
      impact: idea.impact,
      solution: idea.solution ?? "",
      beneficiaries: idea.beneficiaries ?? "",
      frequency: idea.frequency ?? "",
      timeSpent: idea.timeSpent ?? "",
      notes: idea.notes ?? "",
    });
  }, [ideaId, form.reset]);

  const steps = [
    { title: t("form.stepProblem"), fields: ["title", "departmentId", "problem", "impact"] as const },
    { title: t("form.stepSolution"), fields: ["solution", "beneficiaries"] as const },
    { title: t("form.stepExtras"), fields: ["frequency", "timeSpent", "notes"] as const },
  ];

  async function validateStep(): Promise<boolean> {
    const fields = steps[step]?.fields ?? [];
    return form.trigger([...fields]);
  }

  async function persist(status: "DRAFT" | "SUBMITTED") {
    const valid = await form.trigger();
    if (!valid) return;
    const values = form.getValues();
    if (isEdit && ideaId) {
      ideaService.update(ideaId, { ...values, status });
      navigate(innovationPaths.collaborator.ideaDetail(ideaId));
      return;
    }
    const created = ideaService.create({
      ...values,
      submitterUserId: collaboratorId,
      status,
    });
    navigate(innovationPaths.collaborator.ideaDetail(created.id));
  }

  if (isEdit && !existing) {
    return (
      <InnovationHubLayout>
        <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
        <Link to={innovationPaths.collaborator.ideas} className="mt-4 text-sm font-semibold text-[var(--ih-brand)]">
          {t("form.backToList")}
        </Link>
      </InnovationHubLayout>
    );
  }

  return (
    <InnovationHubLayout>
      <PageHeader
        title={isEdit ? t("ideaEdit.title") : t("newIdea.title")}
        subtitle={isEdit ? t("ideaEdit.subtitle") : t("newIdea.subtitle")}
        actions={
          <Link
            to={isEdit && ideaId ? innovationPaths.collaborator.ideaDetail(ideaId) : innovationPaths.collaborator.ideas}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--ih-brand)]"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {t("form.cancel")}
          </Link>
        }
      />

      <ol className="mb-6 flex flex-wrap gap-2">
        {steps.map((s, index) => (
          <li
            key={s.title}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              index === step
                ? "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]"
                : index < step
                  ? "bg-[var(--ih-green-soft)] text-[var(--ih-green)]"
                  : "bg-[var(--ih-soft)] text-[var(--ih-muted)]"
            }`}
          >
            {index + 1}. {s.title}
          </li>
        ))}
      </ol>

      <form
        className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-6 shadow-[0_2px_5px_#19234105]"
        onSubmit={(e) => e.preventDefault()}
      >
        {step === 0 ? (
          <FormFields
            form={form}
            t={t}
            departments={departments}
            fields={["title", "departmentId", "problem", "impact"]}
          />
        ) : null}
        {step === 1 ? (
          <FormFields form={form} t={t} departments={departments} fields={["solution", "beneficiaries"]} />
        ) : null}
        {step === 2 ? (
          <FormFields form={form} t={t} departments={departments} fields={["frequency", "timeSpent", "notes"]} />
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ih-border)] pt-6">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold text-[var(--ih-text)] disabled:opacity-40"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {t("form.back")}
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void persist("DRAFT")}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold text-[var(--ih-text)]"
            >
              <Save className="size-4" aria-hidden />
              {t("form.saveDraft")}
            </button>
            {step < steps.length - 1 ? (
              <button
                type="button"
                onClick={async () => {
                  if (await validateStep()) setStep((s) => s + 1);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white"
              >
                {t("form.next")}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void persist("SUBMITTED")}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white"
              >
                <Send className="size-4" aria-hidden />
                {t("form.submit")}
              </button>
            )}
          </div>
        </div>
      </form>
    </InnovationHubLayout>
  );
}

function FormFields({
  form,
  t,
  departments,
  fields,
}: {
  form: ReturnType<typeof useForm<IdeaFormValues>>;
  t: (key: string) => string;
  departments: ReturnType<typeof departmentService.list>;
  fields: readonly (keyof IdeaFormValues)[];
}) {
  const departmentOptions = departments.map((d) => ({ id: d.id, label: d.name }));

  return (
    <div className="flex flex-col gap-4">
      {fields.includes("title") ? (
        <IhRhfTextField control={form.control} name="title" label={t("form.title")} />
      ) : null}
      {fields.includes("departmentId") ? (
        <IhRhfSelectField
          control={form.control}
          name="departmentId"
          label={t("form.department")}
          options={departmentOptions}
        />
      ) : null}
      {fields.includes("problem") ? (
        <IhRhfTextAreaField
          control={form.control}
          name="problem"
          label={t("form.problem")}
          rows={4}
        />
      ) : null}
      {fields.includes("impact") ? (
        <IhRhfTextAreaField control={form.control} name="impact" label={t("form.impact")} rows={3} />
      ) : null}
      {fields.includes("solution") ? (
        <IhRhfTextAreaField
          control={form.control}
          name="solution"
          label={t("form.solution")}
          rows={4}
        />
      ) : null}
      {fields.includes("beneficiaries") ? (
        <IhRhfTextField
          control={form.control}
          name="beneficiaries"
          label={t("form.beneficiaries")}
        />
      ) : null}
      {fields.includes("frequency") ? (
        <IhRhfTextField control={form.control} name="frequency" label={t("form.frequency")} />
      ) : null}
      {fields.includes("timeSpent") ? (
        <IhRhfTextField control={form.control} name="timeSpent" label={t("form.timeSpent")} />
      ) : null}
      {fields.includes("notes") ? (
        <IhRhfTextAreaField control={form.control} name="notes" label={t("form.notes")} rows={3} />
      ) : null}
    </div>
  );
}