import { Table } from "@heroui/react";
import { History } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import type { IdeaChangeArea } from "@/features/innovation-hub/domain/audit";
import { useDemoCatalog } from "@/features/innovation-hub/hooks/use-demo-catalog";
import { formatDateTime } from "@/features/innovation-hub/utils/format-date";
import { listAuditEventsForIdea, resolveIdeaChangeArea } from "@/features/innovation-hub/utils/idea-audit";
import { userService } from "@/services/userService";

import { EmptyState } from "../shared/EmptyState";

const CHANGE_AREA_CLASS: Record<IdeaChangeArea, string> = {
  DESCRIPTION: "bg-[var(--ih-soft)] text-[var(--ih-text)]",
  BUSINESS_RULES: "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]",
  PROTOTYPE: "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]",
  REQUIREMENTS: "bg-[var(--ih-blue-soft)] text-[var(--ih-blue)]",
  ACCEPTANCE_CRITERIA: "bg-[var(--ih-green-soft)] text-[var(--ih-green)]",
  SPECIFICATION: "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]",
  INTERVIEW: "bg-[var(--ih-soft)] text-[var(--ih-muted)]",
  STATUS: "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]",
  APPROVAL: "bg-[var(--ih-green-soft)] text-[var(--ih-green)]",
  ATTACHMENT: "bg-[var(--ih-soft)] text-[var(--ih-muted)]",
  READINESS: "bg-[var(--ih-blue-soft)] text-[var(--ih-blue)]",
};

export function IdeaChangeHistoryTab({ ideaId }: { ideaId: string }) {
  const { t } = useTranslation("innovationHub");
  const auditEvents = useDemoCatalog((s) => s.auditEvents);

  const rows = useMemo(() => {
    return listAuditEventsForIdea(auditEvents, ideaId)
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((event) => {
        const actor = userService.getById(event.actorUserId);
        const changeArea = resolveIdeaChangeArea(event);
        const summary =
          event.metadata?.summary ??
          t(`ideaDetail.history.actions.${event.action}`, { defaultValue: event.action });
        return {
          id: event.id,
          createdAt: event.createdAt,
          actorName: actor?.name ?? t("ideaDetail.history.unknownActor"),
          changeArea,
          summary,
          reference: event.metadata?.reference,
          action: event.action,
        };
      });
  }, [auditEvents, ideaId, t]);

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
      <div className="border-b border-[var(--ih-border)] bg-[var(--surface)] px-5 py-4">
        <h2 className="text-sm font-semibold text-[var(--ih-text)]">{t("ideaDetail.history.title")}</h2>
        <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideaDetail.history.subtitle")}</p>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          icon={History}
          title={t("ideaDetail.historyEmpty")}
          description={t("ideaDetail.historyEmptyHint")}
        />
      ) : (
      <Table className="brt-data-table table-root table-root--primary w-full">
        <Table.ScrollContainer>
          <Table.Content aria-label={t("ideaDetail.history.tableAriaLabel")} className="min-w-[720px]">
            <Table.Header>
              <Table.Column isRowHeader>{t("ideaDetail.history.columns.changedAt")}</Table.Column>
              <Table.Column>{t("ideaDetail.history.columns.actor")}</Table.Column>
              <Table.Column>{t("ideaDetail.history.columns.changeArea")}</Table.Column>
              <Table.Column>{t("ideaDetail.history.columns.detail")}</Table.Column>
              <Table.Column>{t("ideaDetail.history.columns.reference")}</Table.Column>
              <Table.Column>{t("ideaDetail.history.columns.action")}</Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map((row) => (
                <Table.Row key={row.id}>
                  <Table.Cell className="whitespace-nowrap text-xs text-[var(--ih-text)]">
                    <time dateTime={row.createdAt}>{formatDateTime(row.createdAt)}</time>
                  </Table.Cell>
                  <Table.Cell className="text-sm font-medium text-[var(--ih-text)]">{row.actorName}</Table.Cell>
                  <Table.Cell>
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold leading-5 ${CHANGE_AREA_CLASS[row.changeArea]}`}
                    >
                      {t(`ideaDetail.history.changeArea.${row.changeArea}`)}
                    </span>
                  </Table.Cell>
                  <Table.Cell className="max-w-xs text-sm leading-relaxed text-[var(--ih-muted)]">
                    {row.summary}
                  </Table.Cell>
                  <Table.Cell className="font-mono text-xs text-[var(--ih-brand)]">
                    {row.reference ?? "—"}
                  </Table.Cell>
                  <Table.Cell className="font-mono text-[10px] uppercase tracking-wide text-[var(--ih-subtle)]">
                    {row.action}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
      )}
    </section>
  );
}