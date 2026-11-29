import { ClipboardList } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { env } from "@/config/env";
import type { IdeaObservation } from "@/features/innovation-hub/domain/idea-observation";
import { runCrudMutation } from "@/lib/crud-toast";
import {
  ideaObservationService,
  useInvalidateIdeaObservations,
} from "@/services/ideaObservationService";
import { isIdeaModuleMutationLocked } from "@/services/ideaModuleService";

import { EmptyState } from "../shared/EmptyState";
import { PanelNewButton } from "../shared/PanelNewButton";
import { ObservationApproveDialog } from "./ObservationApproveDialog";
import { ObservationCard } from "./ObservationCard";
import { ObservationCreateDrawer } from "./ObservationCreateDrawer";

type Props = {
  ideaId: string;
  submitterUserId: string;
  ideaStatus?: string;
};

export function IdeaObservationsTab({ ideaId, submitterUserId, ideaStatus }: Props) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateIdeaObservations();
  const observations = ideaObservationService.useList(ideaId);
  const mutationLocked = isIdeaModuleMutationLocked(ideaStatus);

  const [createOpen, setCreateOpen] = useState(false);
  const [approveTarget, setApproveTarget] = useState<IdeaObservation | null>(null);

  async function confirmApprove(): Promise<boolean> {
    if (!approveTarget) return false;
    const obs = approveTarget;
    const result = await runCrudMutation(t, {
      domain: "ideaObservations",
      action: "updated",
      run: async () => {
        await ideaObservationService.approve(ideaId, obs.id);
        invalidate(ideaId);
      },
      onSuccess: () => setApproveTarget(null),
    });
    return result.ok;
  }

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
        <div className="border-b border-[var(--ih-border)] bg-[var(--surface)] px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--ih-text)]">{t("ideaObservations.title")}</h2>
              <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideaObservations.subtitle")}</p>
            </div>
            {!mutationLocked && !env.useMockApi ? (
              <PanelNewButton
                label={t("ideaObservations.newButton")}
                onClick={() => setCreateOpen(true)}
              />
            ) : null}
          </div>
        </div>

        {env.useMockApi ? (
          <div className="px-5 py-6">
            <p className="text-sm text-[var(--ih-muted)]">{t("ideaObservations.mockApiHint")}</p>
          </div>
        ) : observations.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={t("ideaObservations.empty")}
            description={t("ideaObservations.emptyHint")}
          />
        ) : (
          <div className="flex flex-col gap-2 px-5 py-4">
            {observations.map((obs) => (
              <ObservationCard
                key={obs.id}
                observation={obs}
                ideaSubmitterId={submitterUserId}
                onApprove={setApproveTarget}
              />
            ))}
          </div>
        )}
      </section>

      <ObservationCreateDrawer ideaId={ideaId} open={createOpen} onOpenChange={setCreateOpen} />

      <ObservationApproveDialog
        isOpen={approveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null);
        }}
        observationTitle={approveTarget?.title ?? ""}
        onConfirm={confirmApprove}
      />
    </>
  );
}