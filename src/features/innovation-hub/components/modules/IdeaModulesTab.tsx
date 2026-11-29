import { Table } from "@heroui/react";
import { Boxes, Eye, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { DeleteConfirmAlertDialog } from "@/components/ui/DeleteConfirmAlertDialog";
import { IconActionButton } from "@/components/ui/IconActionButton";
import type { IdeaModule } from "@/features/innovation-hub/domain/types";
import { ideaModuleService } from "@/services/ideaModuleService";

import { EmptyState } from "../shared/EmptyState";
import { PanelNewButton } from "../shared/PanelNewButton";
import { IdeaModuleStatusBadge } from "./IdeaModuleStatusBadge";
import { ModuleCreateDrawer } from "./ModuleCreateDrawer";
import { ModuleDescriptionEditDrawer } from "./ModuleDescriptionEditDrawer";
import { ModuleViewDrawer } from "./ModuleViewDrawer";

export function IdeaModulesTab({ ideaId }: { ideaId: string }) {
  const { t } = useTranslation("innovationHub");
  const modules = ideaModuleService.useListByIdea(ideaId);
  const [viewModuleId, setViewModuleId] = useState<string | null>(null);
  const [editModuleId, setEditModuleId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<IdeaModule | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const viewModule = viewModuleId ? ideaModuleService.getById(viewModuleId) : undefined;
  const editModule = editModuleId ? ideaModuleService.getById(editModuleId) : undefined;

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

  function confirmDelete() {
    if (!deleteTarget) return;
    const mod = deleteTarget;
    ideaModuleService.remove(mod.id);
    if (viewModuleId === mod.id) {
      setViewOpen(false);
      setViewModuleId(null);
    }
    if (editModuleId === mod.id) {
      setEditOpen(false);
      setEditModuleId(null);
    }
    setDeleteTarget(null);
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
            <PanelNewButton label={t("ideaModules.newButton")} onClick={() => setCreateOpen(true)} />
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
            <Table.Content aria-label={t("ideaModules.tableAriaLabel")} className="min-w-[640px]">
              <Table.Header>
                <Table.Column isRowHeader>{t("ideaModules.columns.name")}</Table.Column>
                <Table.Column>{t("ideaModules.columns.description")}</Table.Column>
                <Table.Column>{t("ideaModules.columns.status")}</Table.Column>
                <Table.Column className="text-right">{t("table.actions")}</Table.Column>
              </Table.Header>
              <Table.Body>
                {modules.map((mod) => (
                  <Table.Row key={mod.id}>
                    <Table.Cell className="text-sm font-medium text-[var(--ih-text)]">{mod.name}</Table.Cell>
                    <Table.Cell>
                      <span className="block line-clamp-2 text-sm leading-relaxed text-[var(--ih-muted)]">
                        {mod.description}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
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
        description={
          deleteTarget
            ? t("ideaModules.deleteConfirm", { name: deleteTarget.name })
            : ""
        }
        onConfirm={confirmDelete}
      />
    </>
  );
}