import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import {
  ModuleOpenSpecEditor,
  type ModuleOpenSpecEditorHandle,
} from "@/features/innovation-hub/components/open-spec/ModuleOpenSpecEditor";
import { useRequirementAccess } from "@/features/innovation-hub/hooks/use-requirement-access";
import { ideaModuleService } from "@/services/ideaModuleService";
import { ideaService } from "@/services/ideaService";
import { openSpecService } from "@/services/openSpecService";

import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { PageHeader } from "../components/shared/PageHeader";

export function ModuleOpenSpecPage() {
  const { t } = useTranslation("innovationHub");
  const navigate = useNavigate();
  const { ideaId, moduleId } = useParams<{ ideaId: string; moduleId: string }>();
  const editorRef = useRef<ModuleOpenSpecEditorHandle>(null);
  const [saving, setSaving] = useState(false);
  const ideas = ideaService.useList();
  const idea = ideaId ? ideas.find((i) => i.id === ideaId) ?? ideaService.getById(ideaId) : undefined;
  const { modules, isLoading: modulesLoading } = ideaModuleService.useModulesState(ideaId ?? "");
  const module = moduleId ? modules.find((m) => m.id === moduleId) : undefined;
  const { openSpec, isLoading: specLoading } = openSpecService.useOpenSpecState(ideaId ?? "", moduleId ?? "");
  const { canMutateRf, adminOwnerReadOnly } = useRequirementAccess(ideaId ?? "", idea);
  const readOnly = !canMutateRf;

  if (!ideaId || !moduleId || (!modulesLoading && !module)) {
    return (
      <InnovationHubLayout>
        <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
      </InnovationHubLayout>
    );
  }

  const backUrl = `${innovationPaths.collaborator.ideaDetail(ideaId)}?tab=requirements`;

  return (
    <InnovationHubLayout>
      <PageHeader
        breadcrumbs={[
          { label: t("ideas.title"), to: innovationPaths.collaborator.ideas },
          { label: idea?.title ?? t("ideaDetail.title"), to: innovationPaths.collaborator.ideaDetail(ideaId) },
          { label: t("openSpec.breadcrumb") },
        ]}
        title={module?.name ?? t("openSpec.pageTitle")}
        actions={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Link
              to={backUrl}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--ih-border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--ih-text)] hover:bg-[var(--ih-soft)]"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {t("openSpec.backShort")}
            </Link>
            {!readOnly ? (
              <button
                type="button"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
                onClick={() => editorRef.current?.save()}
              >
                <Save className="size-4" aria-hidden />
                {t("openSpec.save")}
              </button>
            ) : null}
          </div>
        }
      />

      {adminOwnerReadOnly ? (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {t("requirements.adminOwnerReadOnly")}
        </p>
      ) : null}

      {modulesLoading || specLoading ? (
        <div className="flex items-center justify-center gap-2 py-24 text-sm text-[var(--ih-muted)]">
          <Loader2 className="size-5 animate-spin" aria-hidden />
          {t("openSpec.loading")}
        </div>
      ) : (
        <ModuleOpenSpecEditor
          ref={editorRef}
          ideaId={ideaId}
          moduleId={moduleId}
          readOnly={readOnly}
          initial={openSpec}
          onSavingChange={setSaving}
          onSaved={() => navigate(backUrl, { replace: true })}
        />
      )}
    </InnovationHubLayout>
  );
}