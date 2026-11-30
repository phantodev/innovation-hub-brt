import { Table, toast } from "@heroui/react";
import { Bot, Boxes, Eye, Loader2, Pencil, Sparkles, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { DeleteConfirmAlertDialog } from "@/components/ui/DeleteConfirmAlertDialog";
import { IconActionButton } from "@/components/ui/IconActionButton";
import { env } from "@/config/env";
import type { IdeaModule } from "@/features/innovation-hub/domain/types";
import { runCrudMutation, showCrudError } from "@/lib/crud-toast";
import { useDemoStore } from "@/services/adapters/demo/demo-store";
import {
  ideaModuleService,
  isIdeaModuleMutationLocked,
  useInvalidateIdeaModules,
} from "@/services/ideaModuleService";
import { countRequirementsByModule, useInvalidateRequirements } from "@/services/requirementService";

import { EmptyState } from "../shared/EmptyState";
import { PanelNewButton } from "../shared/PanelNewButton";
import { IdeaModuleStatusBadge } from "./IdeaModuleStatusBadge";
import { ModuleCreateDrawer } from "./ModuleCreateDrawer";
import { ModuleDescriptionEditDrawer } from "./ModuleDescriptionEditDrawer";
import { ModuleViewDrawer } from "./ModuleViewDrawer";

type Props = {
  ideaId: string;
  ideaStatus?: string;
  modulesUnlocked?: boolean;
  onGoToOverview?: () => void;
};

function countLinkedRequirements(ideaId: string, mod: IdeaModule): number {
  if (!env.useMockApi) {
    return countRequirementsByModule(ideaId, mod.id);
  }
  const ref = mod.moduleId ?? mod.id;
  return useDemoStore
    .getState()
    .requirements.filter((r) => r.ideaId === ideaId && r.module === ref).length;
}

export function IdeaModulesTab({
  ideaId,
  ideaStatus,
  modulesUnlocked = true,
  onGoToOverview,
}: Props) {
  const { t } = useTranslation("innovationHub");
  const invalidateModules = useInvalidateIdeaModules();
  const invalidateRequirements = useInvalidateRequirements();
  const { modules } = ideaModuleService.useModulesState(ideaId);
  const moduleMutationLocked = isIdeaModuleMutationLocked(ideaStatus) || !modulesUnlocked;
  const [viewModuleId, setViewModuleId] = useState<string | null>(null);
  const [editModuleId, setEditModuleId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<IdeaModule | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [eraldinhoDiscovering, setEraldinhoDiscovering] = useState(false);

  const viewModule = useMemo(
    () => (viewModuleId ? modules.find((m) => m.id === viewModuleId) : undefined),
    [modules, viewModuleId],
  );
  const editModule = useMemo(
    () => (editModuleId ? modules.find((m) => m.id === editModuleId) : undefined),
    [modules, editModuleId],
  );

  function openView(mod: IdeaModule) {
    setViewModuleId(mod.id);
    setViewOpen(true);
  }

  function openEdit(mod: IdeaModule) {
    setEditModuleId(mod.id);
    setEditOpen(true);
  }

  function requestDelete(mod: IdeaModule) {
    setDeleteTarget(mod);
  }

  async function confirmDelete(): Promise<boolean> {
    if (!deleteTarget) return false;
    const mod = deleteTarget;
    const previewCount = countLinkedRequirements(ideaId, mod);

    const result = await runCrudMutation(t, {
      domain: "ideaModules",
      action: "deleted",
      cascadedRequirements: env.useMockApi ? previewCount : undefined,
      cascadedRequirementsFromResult: (removed) =>
        removed.cascadedRequirementsCount > 0 ? removed.cascadedRequirementsCount : undefined,
      run: async () => {
        const removed = await ideaModuleService.remove(ideaId, mod.id);
        invalidateModules(ideaId);
        invalidateRequirements(ideaId);
        const cascadedRequirements = removed.cascadedRequirementsCount ?? previewCount;
        if (env.useMockApi && cascadedRequirements > 0) {
          const { requirements, deleteRequirement } = useDemoStore.getState();
          const ref = mod.moduleId ?? mod.id;
          const ids = requirements
            .filter((r) => r.ideaId === ideaId && r.module === ref)
            .map((r) => r.id);
          for (const id of ids) {
            deleteRequirement(id);
          }
        }
        return removed;
      },
      onSuccess: () => {
        if (viewModuleId === mod.id) {
          setViewOpen(false);
          setViewModuleId(null);
        }
        if (editModuleId === mod.id) {
          setEditOpen(false);
          setEditModuleId(null);
        }
        setDeleteTarget(null);
      },
    });
    return result.ok;
  }

  async function runEraldinhoDiscover() {
    if (eraldinhoDiscovering || moduleMutationLocked) return;
    setEraldinhoDiscovering(true);
    try {
      const result = await ideaModuleService.discoverWithEraldinho(ideaId);
      invalidateModules(ideaId);
      queueMicrotask(() => {
        const key =
          result.skippedDuplicates > 0
            ? "ideaModules.toast.eraldinhoDiscoveredWithSkipped"
            : "ideaModules.toast.eraldinhoDiscovered";
        toast.success(
          t(key, {
            count: result.created.length,
            skipped: result.skippedDuplicates,
          }),
        );
      });
    } catch (error) {
      showCrudError(t, error);
    } finally {
      setEraldinhoDiscovering(false);
    }
  }

  const deleteDescription = useMemo(() => {
    if (!deleteTarget) return "";
    const n = countLinkedRequirements(ideaId, deleteTarget);
    if (n > 0) {
      return t("ideaModules.deleteConfirmWithRequirements", {
        name: deleteTarget.name,
        count: n,
      });
    }
    return t("ideaModules.deleteConfirm", { name: deleteTarget.name });
  }, [deleteTarget, ideaId, t]);

  if (!modulesUnlocked) {
    return (
      <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] px-5 py-8">
        <EmptyState
          icon={Bot}
          title={t("ideaModules.eraldinhoLockedTitle")}
          description={t("ideaModules.eraldinhoLockedHint")}
        />
        {onGoToOverview ? (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              className="text-sm font-semibold text-[var(--ih-brand)]"
              onClick={onGoToOverview}
            >
              {t("ideaModules.eraldinhoLockedCta")}
            </button>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
        <div className="border-b border-[var(--ih-border)] bg-[var(--surface)] px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--ih-text)]">{t("ideaModules.title")}</h2>
              <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideaModules.subtitle")}</p>
            </div>
            {!moduleMutationLocked ? (
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--ih-brand)]/35 bg-[var(--ih-brand)]/8 px-3 py-1.5 text-sm font-semibold text-[var(--ih-brand)] hover:bg-[var(--ih-brand)]/12 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={eraldinhoDiscovering}
                  onClick={() => void runEraldinhoDiscover()}
                >
                  {eraldinhoDiscovering ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <Sparkles className="size-4" aria-hidden />
                  )}
                  {eraldinhoDiscovering
                    ? t("ideaModules.eraldinhoDiscovering")
                    : t("ideaModules.eraldinhoDiscoverButton")}
                </button>
                <PanelNewButton label={t("ideaModules.newButton")} onClick={() => setCreateOpen(true)} />
              </div>
            ) : null}
          </div>
        </div>

        {modules.length === 0 ? (
          <EmptyState
            icon={Boxes}
            title={t("ideaModules.empty")}
            description={t("ideaModules.emptyHint")}
          />
        ) : (
        <Table className="brt-data-table table-root table-root--primary w-full">
          <Table.ScrollContainer>
            <Table.Content aria-label={t("ideaModules.tableAriaLabel")} className="min-w-[720px]">
              <Table.Header>
                <Table.Column isRowHeader className="w-[14rem] min-w-[14rem]">
                  {t("ideaModules.columns.name")}
                </Table.Column>
                <Table.Column>{t("ideaModules.columns.description")}</Table.Column>
                <Table.Column className="w-[7.5rem] min-w-[7.5rem]">{t("ideaModules.columns.status")}</Table.Column>
                <Table.Column className="text-right">{t("table.actions")}</Table.Column>
              </Table.Header>
              <Table.Body>
                {modules.map((mod) => (
                  <Table.Row key={mod.id}>
                    <Table.Cell className="w-[14rem] min-w-[14rem] whitespace-nowrap text-sm font-medium text-[var(--ih-text)]">
                      {mod.name}
                    </Table.Cell>
                    <Table.Cell>
                      <span className="block line-clamp-2 text-sm leading-relaxed text-[var(--ih-muted)]">
                        {mod.description}
                      </span>
                    </Table.Cell>
                    <Table.Cell className="w-[7.5rem] min-w-[7.5rem]">
                      <IdeaModuleStatusBadge status={mod.status} />
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex items-center justify-end gap-0.5">
                        <IconActionButton
                          icon={Eye}
                          label={t("ideaModules.viewDescription", { name: mod.name })}
                          onPress={() => openView(mod)}
                          tone="sky"
                        />
                        {!moduleMutationLocked ? (
                          <>
                            <IconActionButton
                              icon={Pencil}
                              label={t("ideaModules.editDescription", { name: mod.name })}
                              onPress={() => openEdit(mod)}
                              tone="violet"
                            />
                            <IconActionButton
                              icon={Trash2}
                              label={t("ideaModules.delete", { name: mod.name })}
                              onPress={() => requestDelete(mod)}
                              tone="rose"
                            />
                          </>
                        ) : null}
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
        )}
      </section>

      <ModuleCreateDrawer ideaId={ideaId} open={createOpen} onOpenChange={setCreateOpen} />
      <ModuleViewDrawer module={viewModule} open={viewOpen} onOpenChange={setViewOpen} />
      <ModuleDescriptionEditDrawer module={editModule} open={editOpen} onOpenChange={setEditOpen} />

      <DeleteConfirmAlertDialog
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("ideaModules.deleteDialogTitle")}
        description={deleteDescription}
        onConfirm={() => confirmDelete()}
      />
    </>
  );
}