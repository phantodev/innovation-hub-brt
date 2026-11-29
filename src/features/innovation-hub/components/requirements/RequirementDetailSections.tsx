import { Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type { BusinessRule, Requirement, RequirementVersion } from "@/features/innovation-hub/domain/types";
import { IhTextAreaField } from "../shared/ih-form-fields";
import { runCrudMutation } from "@/lib/crud-toast";
import { businessRuleService } from "@/services/businessRuleService";
import { requirementService, useInvalidateRequirements } from "@/services/requirementService";

type ContentSectionProps = {
  detail: Requirement;
  version: RequirementVersion | undefined;
  canEdit: boolean;
};

export function RequirementContentSection({ detail, version, canEdit }: ContentSectionProps) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateRequirements();
  const [content, setContent] = useState(version?.content ?? "");
  const [versions, setVersions] = useState<RequirementVersion[]>([]);

  useEffect(() => {
    setContent(version?.content ?? "");
  }, [version?.content, version?.id]);

  useEffect(() => {
    let cancelled = false;
    void requirementService.listVersions(detail.ideaId, detail.id).then((rows) => {
      if (!cancelled) setVersions(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [detail.id, detail.ideaId, version?.id]);

  async function saveContent() {
    if (!content.trim()) return;
    await runCrudMutation(t, {
      domain: "requirements",
      action: "updated",
      run: async () => {
        const updated = await requirementService.updateContent(
          detail.ideaId,
          detail.id,
          content.trim(),
        );
        if (updated?.currentVersionId) {
          const nextVersion = requirementService.getVersion(updated.currentVersionId);
          if (nextVersion) setContent(nextVersion.content);
        }
        invalidate(detail.ideaId);
        const rows = await requirementService.listVersions(detail.ideaId, detail.id);
        setVersions(rows);
      },
    });
  }

  return (
    <section className="mt-6 space-y-4 rounded-xl border border-[var(--ih-border)] bg-[var(--field-inset)] p-4">
      <h3 className="text-sm font-semibold text-[var(--ih-text)]">
        {t("requirements.drawer.contentEditor")}
      </h3>
      {canEdit ? (
        <>
          <IhTextAreaField
            aria-label={t("requirements.drawer.contentEditor")}
            value={content}
            onChange={setContent}
            rows={8}
            className="min-h-[10rem] font-mono text-xs"
          />
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-3 py-2 text-sm font-semibold text-white"
            onClick={() => void saveContent()}
          >
            <Save className="size-4" aria-hidden />
            {t("requirements.drawer.saveContent")}
          </button>
        </>
      ) : (
        <pre className="whitespace-pre-wrap text-xs leading-6 text-[var(--ih-text)]">{content}</pre>
      )}
      <motionlessVersionsList versions={versions} t={t} />
    </section>
  );
}

function motionlessVersionsList({
  versions,
  t,
}: {
  versions: RequirementVersion[];
  t: (k: string, o?: Record<string, unknown>) => string;
}) {
  if (versions.length === 0) return null;
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--ih-muted)]">
        {t("requirements.drawer.versionsHistory")}
      </h4>
      <ul className="mt-2 space-y-1 text-xs text-[var(--ih-text)]">
        {versions.map((v) => (
          <li key={v.id}>
            {t("requirements.drawer.versionRow", {
              version: v.version,
              date: new Date(v.createdAt).toLocaleString(),
            })}
          </li>
        ))}
      </ul>
    </div>
  );
}

type ObservationsProps = {
  detail: Requirement;
  canEdit: boolean;
  readOnly: boolean;
};

export function RequirementArchitectObservationsSection({
  detail,
  canEdit,
  readOnly,
}: ObservationsProps) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateRequirements();
  const [text, setText] = useState(detail.architectComplement ?? "");

  useEffect(() => {
    setText(detail.architectComplement ?? "");
  }, [detail.architectComplement, detail.id]);

  async function save() {
    await runCrudMutation(t, {
      domain: "requirements",
      action: "updated",
      run: async () => {
        await requirementService.updateObservations(detail.ideaId, detail.id, text);
        invalidate(detail.ideaId);
      },
    });
  }

  return (
    <section className="mt-6 space-y-3 rounded-xl border border-[var(--ih-border)] bg-[var(--field-inset)] p-4">
      <h3 className="text-sm font-semibold text-[var(--ih-text)]">
        {t("requirements.drawer.architectObservations")}
      </h3>
      {canEdit ? (
        <>
          <IhTextAreaField
            aria-label={t("requirements.drawer.architectObservations")}
            value={text}
            onChange={setText}
            rows={4}
          />
          <button
            type="button"
            className="rounded-lg bg-[var(--ih-brand)] px-3 py-2 text-sm font-semibold text-white"
            onClick={() => void save()}
          >
            {t("form.save")}
          </button>
        </>
      ) : (
        <p className="text-sm leading-6 text-[var(--ih-text)]">
          {readOnly && text ? text : t("requirements.drawer.architectObservationsEmpty")}
        </p>
      )}
    </section>
  );
}

type RulesProps = {
  detail: Requirement;
  rules: BusinessRule[];
  canMutate: boolean;
};

export function RequirementBusinessRulesSection({ detail, rules, canMutate }: RulesProps) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateRequirements();
  const [description, setDescription] = useState("");

  async function addRule() {
    if (!description.trim()) return;
    await runCrudMutation(t, {
      domain: "businessRules",
      action: "created",
      run: async () => {
        await businessRuleService.create({
          ideaId: detail.ideaId,
          description: description.trim(),
          requirementId: detail.id,
        });
        setDescription("");
        invalidate(detail.ideaId);
      },
    });
  }

  async function removeRule(rule: BusinessRule) {
    await runCrudMutation(t, {
      domain: "businessRules",
      action: "deleted",
      run: async () => {
        await businessRuleService.remove(detail.ideaId, rule.id);
        invalidate(detail.ideaId);
      },
    });
  }

  return (
    <section className="mt-6 space-y-3 rounded-xl border border-[var(--ih-border)] bg-[var(--field-inset)] p-4">
      <h3 className="text-sm font-semibold text-[var(--ih-text)]">
        {t("requirements.drawer.businessRules")}
      </h3>
      {rules.length === 0 ? (
        <p className="text-sm text-[var(--ih-muted)]">{t("requirements.drawer.businessRulesEmpty")}</p>
      ) : (
        <ul className="space-y-2">
          {rules.map((rule) => (
            <li
              key={rule.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-[var(--ih-border)] bg-[var(--surface)] px-3 py-2"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--ih-brand)]">{rule.code}</span>
                <p className="mt-1 text-sm text-[var(--ih-text)]">{rule.description}</p>
              </div>
              {canMutate ? (
                <button
                  type="button"
                  className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                  aria-label={t("requirements.drawer.deleteRule", { code: rule.code })}
                  onClick={() => void removeRule(rule)}
                >
                  <Trash2 className="size-4" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {canMutate ? (
        <div className="flex flex-col gap-2 pt-2">
          <IhTextAreaField
            label={t("requirements.drawer.newRuleDescription")}
            value={description}
            onChange={setDescription}
            rows={3}
          />
          <button
            type="button"
            className="self-end rounded-lg border border-[var(--ih-border)] px-3 py-2 text-sm font-semibold"
            onClick={() => void addRule()}
          >
            {t("requirements.drawer.addRule")}
          </button>
        </div>
      ) : null}
    </section>
  );
}