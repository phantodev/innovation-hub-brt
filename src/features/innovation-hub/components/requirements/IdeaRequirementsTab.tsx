import { Boxes, ChevronRight, Loader2 } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { useRequirementAccess } from "@/features/innovation-hub/hooks/use-requirement-access";
import type { IdeaListItem } from "@/services/ideaService";
import { ideaModuleService } from "@/services/ideaModuleService";
import { openSpecService } from "@/services/openSpecService";

import { EmptyState } from "../shared/EmptyState";

export function IdeaRequirementsTab({
  ideaId,
  idea,
}: {
  ideaId: string;
  idea?: IdeaListItem;
}) {
  const { t } = useTranslation("innovationHub");
  const { canMutateRf, adminOwnerReadOnly } = useRequirementAccess(ideaId, idea);
  const { modules, isLoading: modulesLoading } = ideaModuleService.useModulesState(ideaId);
  const moduleIds = useMemo(() => modules.map((m) => m.id), [modules]);
  const { summaries, byModule, isLoading: summariesLoading } = openSpecService.useSummariesState(
    ideaId,
    moduleIds,
  );

  const loading = modulesLoading || (moduleIds.length > 0 && summariesLoading);

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
      <div className="border-b border-[var(--ih-border)] bg-[var(--surface)] px-5 py-4">
        <h2 className="text-sm font-semibold text-[var(--ih-text)]">{t("requirements.title")}</h2>
        <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("openSpec.tabHint")}</p>
        {adminOwnerReadOnly ? (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {t("requirements.adminOwnerReadOnly")}
          </p>
        ) : null}
      </div>

      <div className="p-5">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-[var(--ih-muted)]">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {t("openSpec.loading")}
          </div>
        ) : modules.length === 0 ? (
          <EmptyState
            icon={Boxes}
            title={t("openSpec.noModulesTitle")}
            description={t("openSpec.noModulesHint")}
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {modules.map((mod) => {
              const summary = byModule.get(mod.id) ?? summaries.find((s) => s.moduleId === mod.id);
              const completeness = summary?.completeness ?? {
                reqCount: 0,
                completeReqs: 0,
                percent: 0,
                status: "EMPTY" as const,
              };
              const hasSpec = summary?.hasSpec ?? false;
              const specPath = innovationPaths.collaborator.ideaModuleOpenSpec(ideaId, mod.id);
              const criteriaComplete =
                completeness.reqCount > 0 && completeness.completeReqs === completeness.reqCount;

              return (
                <li key={mod.id}>
                  <article className="flex h-full flex-col rounded-xl border border-[var(--ih-border)] bg-[var(--surface)] p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--ih-muted)]">
                        {t("openSpec.cardModule")}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[var(--ih-text)]">{mod.name}</h3>
                      <p className="mt-2 text-xs text-[var(--ih-muted)]">
                        {t("openSpec.cardStats", {
                          count: completeness.reqCount,
                          percent: completeness.percent,
                        })}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-[var(--ih-brand)]">
                        {t(`openSpec.status.${completeness.status}`)}
                      </p>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--ih-soft)]">
                        <div
                          className={`h-full rounded-full ${
                            criteriaComplete ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                          style={{ width: `${completeness.percent}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      to={specPath}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--ih-border)] bg-[var(--ih-panel)] px-3 py-2 text-sm font-semibold text-[var(--ih-text)] hover:bg-[var(--ih-soft)]"
                    >
                      {hasSpec || completeness.reqCount > 0
                        ? canMutateRf
                          ? t("openSpec.continueCta")
                          : t("openSpec.viewCta")
                        : canMutateRf
                          ? t("openSpec.startCta")
                          : t("openSpec.viewCta")}
                      <ChevronRight className="size-4 text-[var(--ih-muted)]" aria-hidden />
                    </Link>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}