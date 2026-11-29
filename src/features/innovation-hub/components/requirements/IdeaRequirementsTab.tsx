import { ListBox, Pagination, Select, Table } from "@heroui/react";
import { ClipboardList, Eye, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { DeleteConfirmAlertDialog } from "@/components/ui/DeleteConfirmAlertDialog";
import { IconActionButton } from "@/components/ui/IconActionButton";
import type { Requirement, RequirementModuleId } from "@/features/innovation-hub/domain/types";
import { REQUIREMENT_MODULE_IDS } from "@/features/innovation-hub/domain/types";
import { ideaModuleService } from "@/services/ideaModuleService";
import { requirementService } from "@/services/requirementService";

import { EmptyState } from "../shared/EmptyState";
import { PanelNewButton } from "../shared/PanelNewButton";
import { RequirementCreateDrawer } from "./RequirementCreateDrawer";
import { IhSearchField } from "../shared/ih-form-fields";
import { RequirementDetailDrawer } from "./RequirementDetailDrawer";
import { RequirementStatusBadge } from "./RequirementStatusBadge";

const PAGE_SIZE = 20;
const ALL_MODULES = "all" as const;

type ModuleFilter = typeof ALL_MODULES | RequirementModuleId;

export function IdeaRequirementsTab({ ideaId }: { ideaId: string }) {
  const { t } = useTranslation("innovationHub");
  const requirements = requirementService.useListByIdea(ideaId);
  const ideaModules = ideaModuleService.useListByIdea(ideaId);

  const moduleFilterOptions = useMemo(() => {
    if (ideaModules.length > 0) {
      return ideaModules.map((mod) => ({ id: mod.moduleId, label: mod.name }));
    }
    return REQUIREMENT_MODULE_IDS.map((moduleId) => ({
      id: moduleId,
      label: t(`requirements.modules.${moduleId}`),
    }));
  }, [ideaModules, t]);

  function moduleLabel(moduleId: RequirementModuleId): string {
    const mod = ideaModules.find((m) => m.moduleId === moduleId);
    return mod?.name ?? t(`requirements.modules.${moduleId}`);
  }
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>(ALL_MODULES);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Requirement | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requirements.filter((req) => {
      if (moduleFilter !== ALL_MODULES && req.module !== moduleFilter) return false;
      if (!q) return true;
      return (
        req.code.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.summary.toLowerCase().includes(q)
      );
    });
  }, [moduleFilter, requirements, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  useEffect(() => {
    setPage(1);
  }, [moduleFilter, search]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const pages = useMemo(
    () => Array.from({ length: totalPages }, (_, index) => index + 1),
    [totalPages],
  );

  const start = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, filtered.length);

  const detail = detailId ? requirementService.getById(detailId) : undefined;
  const detailVersion = detail ? requirementService.getVersion(detail.currentVersionId) : undefined;
  const detailRules = detail ? requirementService.listBusinessRulesForRequirement(detail.id) : [];

  function openDetail(req: Requirement) {
    setDetailId(req.id);
    setDrawerOpen(true);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const req = deleteTarget;
    requirementService.remove(req.id);
    if (detailId === req.id) {
      setDrawerOpen(false);
      setDetailId(null);
    }
    setDeleteTarget(null);
  }

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
        <div className="border-b border-[var(--ih-border)] bg-[var(--surface)] px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-[var(--ih-text)]">{t("requirements.title")}</h2>
              <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideaDetail.requirementsHint")}</p>
            </div>
            <PanelNewButton label={t("requirements.newButton")} onClick={() => setCreateOpen(true)} />
          </div>
          <div className="ih-panel-toolbar mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select
              className="w-full sm:w-56"
              value={moduleFilter}
              onChange={(value) => setModuleFilter((value as ModuleFilter) ?? ALL_MODULES)}
            >
              <Select.Trigger className="h-10 min-h-10 border border-[var(--ih-border)] bg-[var(--ih-panel)] shadow-none">
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id={ALL_MODULES} textValue={t("requirements.modules.all")}>
                    {t("requirements.modules.all")}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  {moduleFilterOptions.map((option) => (
                    <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
                      {option.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <IhSearchField
              className="ih-panel-search min-w-0 flex-1"
              value={search}
              onChange={setSearch}
              placeholder={t("requirements.searchPlaceholder")}
              prefix={
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-[var(--ih-muted)]"
                  aria-hidden
                />
              }
            />
          </div>
        </div>

        {requirements.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={t("ideaDetail.noRequirements")}
            description={t("ideaDetail.noRequirementsHint")}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={t("ideaDetail.requirementsEmptyFilteredTitle")}
            description={t("ideaDetail.requirementsEmptyFilteredHint")}
          />
        ) : (
          <Table className="brt-data-table table-root table-root--primary w-full">
          <Table.ScrollContainer>
            <Table.Content aria-label={t("requirements.tableAriaLabel")} className="min-w-[640px]">
              <Table.Header>
                <Table.Column isRowHeader>{t("requirements.columns.code")}</Table.Column>
                <Table.Column>{t("requirements.columns.title")}</Table.Column>
                <Table.Column>{t("requirements.columns.module")}</Table.Column>
                <Table.Column>{t("requirements.columns.status")}</Table.Column>
                <Table.Column className="text-right">{t("table.actions")}</Table.Column>
              </Table.Header>
              <Table.Body>
                {paginated.map((req) => (
                  <Table.Row key={req.id}>
                    <Table.Cell className="font-mono text-xs font-semibold text-[var(--ih-text)]">
                      {req.code}
                    </Table.Cell>
                    <Table.Cell>
                      <span className="block text-sm font-medium text-[var(--ih-text)]">{req.title}</span>
                      <span className="mt-0.5 block line-clamp-1 text-xs text-[var(--ih-subtle)]">
                        {req.summary}
                      </span>
                    </Table.Cell>
                    <Table.Cell className="text-xs text-[var(--ih-muted)]">
                      {moduleLabel(req.module)}
                    </Table.Cell>
                    <Table.Cell>
                      <RequirementStatusBadge status={req.status} />
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex items-center justify-end gap-0.5">
                        <IconActionButton
                          icon={Eye}
                          label={t("requirements.viewDetail", { code: req.code })}
                          onPress={() => openDetail(req)}
                          tone="sky"
                        />
                        <IconActionButton
                          icon={Trash2}
                          label={t("requirements.delete", { code: req.code })}
                          onPress={() => setDeleteTarget(req)}
                          tone="rose"
                        />
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
          <Table.Footer>
            <Pagination size="sm">
              <Pagination.Summary>
                {t("requirements.paginationSummary", { from: start, to: end, total: filtered.length })}
              </Pagination.Summary>
              <Pagination.Content>
                <Pagination.Item>
                  <Pagination.Previous
                    isDisabled={page === 1}
                    onPress={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <Pagination.PreviousIcon />
                    {t("requirements.paginationPrev")}
                  </Pagination.Previous>
                </Pagination.Item>
                {pages.map((p) => (
                  <Pagination.Item key={p}>
                    <Pagination.Link isActive={p === page} onPress={() => setPage(p)}>
                      {p}
                    </Pagination.Link>
                  </Pagination.Item>
                ))}
                <Pagination.Item>
                  <Pagination.Next
                    isDisabled={page === totalPages}
                    onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    {t("requirements.paginationNext")}
                    <Pagination.NextIcon />
                  </Pagination.Next>
                </Pagination.Item>
              </Pagination.Content>
            </Pagination>
          </Table.Footer>
          </Table>
        )}
      </section>

      <RequirementCreateDrawer ideaId={ideaId} open={createOpen} onOpenChange={setCreateOpen} />

      <RequirementDetailDrawer
        detail={detail}
        version={detailVersion}
        rules={detailRules}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />

      <DeleteConfirmAlertDialog
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("requirements.deleteDialogTitle")}
        description={
          deleteTarget
            ? t("requirements.deleteConfirm", {
                code: deleteTarget.code,
                title: deleteTarget.title,
              })
            : ""
        }
        onConfirm={confirmDelete}
      />
    </>
  );
}