import { Tabs } from "@heroui/react";
import { ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useState, type Key } from "react";
import { useTranslation } from "react-i18next";

import type {
  OpenSpecRequirementItemV1,
  OpenSpecV1,
} from "@/features/innovation-hub/domain/open-spec";
import {
  computeCompleteness,
  createEmptyOpenSpec,
  createEmptyRequirement,
  isRequirementItemComplete,
  newScenarioId,
  normalizeOpenSpec,
  validateOpenSpecForSave,
} from "@/features/innovation-hub/domain/open-spec";
import { runCrudMutation } from "@/lib/crud-toast";
import { openSpecService, useInvalidateOpenSpec } from "@/services/openSpecService";

import { IhTextAreaField, IhTextField } from "../shared/ih-form-fields";

type EditorTab = "context" | "requirements";

export type ModuleOpenSpecEditorHandle = {
  save: () => void;
};

type Props = {
  ideaId: string;
  moduleId: string;
  readOnly: boolean;
  initial: OpenSpecV1 | null;
  onSaved: () => void;
  onSavingChange?: (saving: boolean) => void;
};

export const ModuleOpenSpecEditor = forwardRef<ModuleOpenSpecEditorHandle, Props>(
  function ModuleOpenSpecEditor(
    { ideaId, moduleId, readOnly, initial, onSaved, onSavingChange },
    ref,
  ) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateOpenSpec();
  const [editorTab, setEditorTab] = useState<EditorTab>("context");
  const [spec, setSpec] = useState<OpenSpecV1>(() => {
    if (initial) return structuredClone(initial);
    const base = createEmptyOpenSpec();
    base.requirements = [createEmptyRequirement(1)];
    return base;
  });
  const [expandedReqIds, setExpandedReqIds] = useState<Set<string>>(() => {
    const first = spec.requirements[0]?.id;
    return first ? new Set([first]) : new Set();
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    onSavingChange?.(saving);
  }, [onSavingChange, saving]);

  useEffect(() => {
    if (initial) {
      setSpec(structuredClone(initial));
      const first = initial.requirements[0]?.id;
      setExpandedReqIds(first ? new Set([first]) : new Set());
    }
  }, [initial]);

  const completeness = useMemo(() => computeCompleteness(spec), [spec]);
  const criteriaComplete =
    completeness.reqCount > 0 && completeness.completeReqs === completeness.reqCount;
  const progressBarColor = criteriaComplete ? "bg-emerald-500" : "bg-rose-500";

  function updateSpec(patch: Partial<OpenSpecV1>) {
    setSpec((prev) => ({ ...prev, ...patch }));
    setValidationError(null);
  }

  function updateRequirement(reqId: string, patch: Partial<OpenSpecRequirementItemV1>) {
    setSpec((prev) => ({
      ...prev,
      requirements: prev.requirements.map((r) => (r.id === reqId ? { ...r, ...patch } : r)),
    }));
    setValidationError(null);
  }

  function toggleReqExpanded(reqId: string) {
    setExpandedReqIds((prev) => {
      const next = new Set(prev);
      if (next.has(reqId)) next.delete(reqId);
      else next.add(reqId);
      return next;
    });
  }

  function addRequirement() {
    const ordinal = spec.requirements.length + 1;
    const next = createEmptyRequirement(ordinal);
    setSpec((prev) => ({
      ...prev,
      requirements: [...prev.requirements, next],
    }));
    setExpandedReqIds((prev) => new Set(prev).add(next.id));
    setEditorTab("requirements");
  }

  function removeRequirement(reqId: string) {
    setSpec((prev) => {
      const next = prev.requirements.filter((r) => r.id !== reqId);
      return {
        ...prev,
        requirements: next.map((r, idx) => ({ ...r, ordinal: idx + 1 })),
      };
    });
    setExpandedReqIds((prev) => {
      const next = new Set(prev);
      next.delete(reqId);
      return next;
    });
  }

  async function handleSave() {
    const code = validateOpenSpecForSave(spec);
    if (code) {
      setValidationError(t(`openSpec.errors.${code}`, { defaultValue: code }));
      return;
    }
    setSaving(true);
    const result = await runCrudMutation(t, {
      domain: "openSpec",
      action: "updated",
      run: async () => {
        await openSpecService.save(ideaId, moduleId, normalizeOpenSpec(spec));
        invalidate(ideaId);
      },
    });
    setSaving(false);
    if (result.ok) onSaved();
  }

  useImperativeHandle(
    ref,
    () => ({
      save: () => {
        void handleSave();
      },
    }),
    [spec, ideaId, moduleId, t, onSaved, invalidate],
  );

  function handleTabChange(key: Key) {
    setEditorTab(key as EditorTab);
  }

  return (
    <div className="ih-open-spec-editor flex min-h-[calc(100dvh-8rem)] flex-col gap-6">
      <div className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--ih-text)]">{t("openSpec.completeness")}</span>
          <span className="text-xs font-mono text-[var(--ih-muted)]">
            {t("openSpec.completenessValue", {
              percent: completeness.percent,
              complete: completeness.completeReqs,
              total: completeness.reqCount,
            })}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--ih-soft)]">
          <div
            className={`h-full rounded-full transition-all ${progressBarColor}`}
            style={{ width: `${completeness.percent}%` }}
            role="progressbar"
            aria-valuenow={completeness.percent}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        <p className="mt-2 text-[11px] text-[var(--ih-muted)]">{t(`openSpec.status.${completeness.status}`)}</p>
      </div>

      {validationError ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">
          {validationError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          orientation="horizontal"
          selectedKey={editorTab}
          onSelectionChange={handleTabChange}
          className="nexu-pill-tabs nexu-pill-tabs--menu"
        >
          <Tabs.ListContainer>
            <Tabs.List
              aria-label={t("openSpec.tabsAriaLabel")}
              className="!inline-flex !w-auto !flex-row !items-center"
            >
              <Tabs.Tab id="context" className="!w-auto shrink-0">
                {t("openSpec.tabContext")}
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="requirements" className="!w-auto shrink-0">
                {t("openSpec.tabRequirements")}
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>
        </Tabs>

        {editorTab === "requirements" && !readOnly ? (
          <button
            type="button"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
            onClick={addRequirement}
          >
            <Plus className="size-4" aria-hidden />
            {t("openSpec.addRequirement")}
          </button>
        ) : null}
      </div>

      {editorTab === "context" ? (
        <section className="space-y-4 rounded-xl border border-[var(--ih-border)] bg-[var(--surface)] p-5">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ih-text)]">{t("openSpec.intentionTitle")}</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ih-muted)]">{t("openSpec.intentionHelp")}</p>
          </div>
          <IhTextAreaField
            label={t("openSpec.intentionField")}
            value={spec.intention}
            onChange={(v) => updateSpec({ intention: v })}
            rows={6}
            isDisabled={readOnly}
          />
        </section>
      ) : (
        <div className="space-y-3">
          {spec.requirements.map((req) => (
            <RequirementAccordionCard
              key={req.id}
              req={req}
              expanded={expandedReqIds.has(req.id)}
              readOnly={readOnly}
              canDelete={spec.requirements.length > 1}
              onToggle={() => toggleReqExpanded(req.id)}
              onRemove={() => removeRequirement(req.id)}
              onChange={(patch) => updateRequirement(req.id, patch)}
              t={t}
            />
          ))}
        </div>
      )}
    </div>
  );
  },
);

function RequirementAccordionCard({
  req,
  expanded,
  readOnly,
  canDelete,
  onToggle,
  onRemove,
  onChange,
  t,
}: {
  req: OpenSpecRequirementItemV1;
  expanded: boolean;
  readOnly: boolean;
  canDelete: boolean;
  onToggle: () => void;
  onRemove: () => void;
  onChange: (patch: Partial<OpenSpecRequirementItemV1>) => void;
  t: (key: string, opts?: Record<string, unknown>) => string;
}) {
  const complete = isRequirementItemComplete(req);
  const titlePreview = req.title.trim() || t("openSpec.reqUntitled");

  return (
    <article
      className={`rounded-xl border bg-[var(--surface)] transition-colors ${
        expanded ? "border-[var(--ih-brand)]/40 shadow-sm" : "border-[var(--ih-border)] overflow-hidden"
      }`}
    >
      <div className="flex items-stretch gap-1">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left hover:bg-[var(--ih-soft)]"
          aria-expanded={expanded}
          onClick={onToggle}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--ih-brand-soft)] font-mono text-xs font-bold text-[var(--ih-brand)]">
            {req.ordinal}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--ih-muted)]">
              {t("openSpec.reqLabel", { n: req.ordinal })}
            </span>
            <span className="block truncate text-sm font-semibold text-[var(--ih-text)]">{titlePreview}</span>
          </span>
          <span
            className={`size-2 shrink-0 rounded-full ${complete ? "bg-emerald-500" : "bg-amber-400"}`}
            title={complete ? t("openSpec.reqComplete") : t("openSpec.reqIncomplete")}
            aria-hidden
          />
          {expanded ? (
            <ChevronDown className="size-5 shrink-0 text-[var(--ih-muted)]" aria-hidden />
          ) : (
            <ChevronRight className="size-5 shrink-0 text-[var(--ih-muted)]" aria-hidden />
          )}
        </button>
        {!readOnly && canDelete ? (
          <button
            type="button"
            className="shrink-0 px-3 text-rose-600 hover:bg-rose-50"
            aria-label={t("openSpec.removeRequirement")}
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
          >
            <Trash2 className="size-4" />
          </button>
        ) : null}
      </div>

      {expanded ? (
        <div className="min-w-0 space-y-5 border-t border-[var(--ih-border)] bg-white px-4 py-5">
          <IhTextField
            label={t("openSpec.reqTitle")}
            value={req.title}
            onChange={(v) => onChange({ title: v })}
            isDisabled={readOnly}
          />
          <IhTextAreaField
            label={t("openSpec.reqDescription")}
            value={req.description}
            onChange={(v) => onChange({ description: v })}
            rows={4}
            isDisabled={readOnly}
          />

          <motionlesscard className="min-w-0 pt-2">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-[var(--ih-text)]">{t("openSpec.gwtTitle")}</h3>
              <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("openSpec.gwtHelp")}</p>
            </div>

            <div className="flex min-w-0 flex-col">
              {req.scenarios.map((scenario, index) => (
                <div key={scenario.id}>
                  {index > 0 ? (
                    <hr
                      className="my-6 border-0 border-t-2 border-[var(--ih-brand)]"
                      aria-hidden
                    />
                  ) : null}
                  <GwtScenarioFields
                    index={index}
                    scenario={scenario}
                    readOnly={readOnly}
                    canRemoveScenario={req.scenarios.length > 1}
                    onChange={(patch) => {
                      onChange({
                        scenarios: req.scenarios.map((s) =>
                          s.id === scenario.id ? { ...s, ...patch } : s,
                        ),
                      });
                    }}
                    onRemove={() => {
                      if (req.scenarios.length <= 1) return;
                      onChange({
                        scenarios: req.scenarios.filter((s) => s.id !== scenario.id),
                      });
                    }}
                    t={t}
                  />
                </div>
              ))}
            </div>

            {!readOnly ? (
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
                onClick={() =>
                  onChange({
                    scenarios: [
                      ...req.scenarios,
                      { id: newScenarioId(), given: "", when: "", then: "", and: [] },
                    ],
                  })
                }
              >
                <Plus className="size-4" aria-hidden />
                {t("openSpec.addScenario")}
              </button>
            ) : null}
          </motionlesscard>
        </div>
      ) : null}
    </article>
  );
}

function GwtScenarioFields({
  scenario,
  index,
  readOnly,
  canRemoveScenario,
  onChange,
  onRemove,
  t,
}: {
  scenario: OpenSpecRequirementItemV1["scenarios"][0];
  index: number;
  readOnly: boolean;
  canRemoveScenario: boolean;
  onChange: (patch: Partial<typeof scenario>) => void;
  onRemove: () => void;
  t: (key: string, opts?: Record<string, unknown>) => string;
}) {
  return (
    <section
      className="min-w-0"
      aria-label={t("openSpec.scenarioLabel", { n: index + 1 })}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--ih-brand)]">
          {t("openSpec.scenarioLabel", { n: index + 1 })}
        </p>
        {!readOnly && canRemoveScenario ? (
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            onClick={onRemove}
            aria-label={t("openSpec.removeScenario", { n: index + 1 })}
          >
            <Trash2 className="size-3.5" aria-hidden />
            {t("openSpec.removeScenarioShort")}
          </button>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <IhTextAreaField
          label={t("openSpec.given")}
          value={scenario.given}
          onChange={(v) => onChange({ given: v })}
          rows={2}
          isDisabled={readOnly}
          className="!bg-white"
        />
        <IhTextAreaField
          label={t("openSpec.when")}
          value={scenario.when}
          onChange={(v) => onChange({ when: v })}
          rows={2}
          isDisabled={readOnly}
          className="!bg-white"
        />
        <IhTextAreaField
          label={t("openSpec.then")}
          value={scenario.then}
          onChange={(v) => onChange({ then: v })}
          rows={3}
          isDisabled={readOnly}
          className="!bg-white"
        />
      </div>
    </section>
  );
}

function motionlesscard({ className, children, ...rest }: React.ComponentProps<"div">) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}