import { LayoutGrid, Table2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { ideaService } from "@/services/ideaService";

import { IdeaStatusBadge } from "../../components/IdeaStatusBadge";
import { InnovationHubLayout } from "../../components/InnovationHubLayout";
import { IdeasDataTable } from "../../components/shared/IdeasDataTable";
import { PageHeader } from "../../components/shared/PageHeader";
import type { IdeaStatus } from "../../domain/status";

const KANBAN_COLUMNS: IdeaStatus[] = [
  "DRAFT",
  "IN_DISCOVERY",
  "WAITING_APPROVAL",
  "APPROVED",
  "REJECTED",
];

export function AdminIdeasPage() {
  const { t } = useTranslation("innovationHub");
  const ideas = ideaService.useList();
  const [view, setView] = useState<"table" | "kanban">("table");

  const byStatus = useMemo(() => {
    const map = new Map<IdeaStatus, typeof ideas>();
    for (const col of KANBAN_COLUMNS) map.set(col, []);
    for (const idea of ideas) {
      const bucket = KANBAN_COLUMNS.includes(idea.status) ? idea.status : "DRAFT";
      map.get(bucket)?.push(idea);
    }
    return map;
  }, [ideas]);

  return (
    <InnovationHubLayout>
      <PageHeader
        title={t("adminIdeas.title")}
        subtitle={t("adminIdeas.subtitle")}
        actions={
          <div className="flex rounded-lg border border-[var(--ih-border)] p-1">
            <button
              type="button"
              aria-pressed={view === "table"}
              onClick={() => setView("table")}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold ${
                view === "table" ? "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]" : "text-[var(--ih-muted)]"
              }`}
            >
              <Table2 className="size-3.5" aria-hidden />
              {t("adminIdeas.viewTable")}
            </button>
            <button
              type="button"
              aria-pressed={view === "kanban"}
              onClick={() => setView("kanban")}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold ${
                view === "kanban" ? "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]" : "text-[var(--ih-muted)]"
              }`}
            >
              <LayoutGrid className="size-3.5" aria-hidden />
              {t("adminIdeas.viewKanban")}
            </button>
          </div>
        }
      />
      {view === "table" ? (
        <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
          <IdeasDataTable ideas={ideas} detailPath={innovationPaths.admin.ideaDetail} />
        </section>
      ) : (
        <div className="grid gap-3 overflow-x-auto md:grid-cols-3 xl:grid-cols-5">
          {KANBAN_COLUMNS.map((status) => (
            <div
              key={status}
              className="min-w-[200px] rounded-xl border border-[var(--ih-border)] bg-[var(--ih-bg)] p-3"
            >
              <h2 className="mb-3 text-[10px] font-bold uppercase text-[var(--ih-muted)]">
                <IdeaStatusBadge status={status} />
              </h2>
              <ul className="space-y-2">
                {(byStatus.get(status) ?? []).map((idea) => (
                  <li key={idea.id}>
                    <KanbanCard ideaId={idea.id} title={idea.title} department={idea.departmentName} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {view === "kanban" ? (
        <p className="mt-3 text-[11px] text-[var(--ih-subtle)]">{t("adminIdeas.kanbanReadOnly")}</p>
      ) : null}
    </InnovationHubLayout>
  );
}

function KanbanCard({
  ideaId,
  title,
  department,
}: {
  ideaId: string;
  title: string;
  department: string;
}) {
  return (
    <Link
      to={innovationPaths.admin.ideaDetail(ideaId)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", ideaId);
        e.dataTransfer.effectAllowed = "move";
      }}
      className="block cursor-grab rounded-lg border border-[var(--ih-border)] bg-[var(--ih-panel)] p-3 text-xs shadow-sm active:cursor-grabbing"
    >
      <strong className="block text-[var(--ih-text)]">{title}</strong>
      <span className="mt-1 block text-[10px] text-[var(--ih-subtle)]">{department}</span>
    </Link>
  );
}