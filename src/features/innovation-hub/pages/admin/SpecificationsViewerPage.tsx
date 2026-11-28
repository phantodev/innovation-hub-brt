import { FileText } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import { ideaService } from "@/services/ideaService";
import { specificationService } from "@/services/specificationService";

import { InnovationHubLayout } from "../../components/InnovationHubLayout";
import { PageHeader } from "../../components/shared/PageHeader";

export function SpecificationsViewerPage() {
  const { t } = useTranslation("innovationHub");
  const { ideaId } = useParams<{ ideaId: string }>();
  const idea = ideaId ? ideaService.getById(ideaId) : undefined;
  const spec = ideaId ? specificationService.getByIdeaId(ideaId) : undefined;
  const version = spec ? specificationService.getVersion(spec.currentVersionId) : undefined;
  const documents = version ? specificationService.listDocuments(version.id) : [];
  const [docId, setDocId] = useState(documents[0]?.id ?? "");

  const activeDoc = documents.find((d) => d.id === docId) ?? documents[0];

  if (!idea || !ideaId) {
    return (
      <InnovationHubLayout>
        <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
      </InnovationHubLayout>
    );
  }

  return (
    <InnovationHubLayout>
      <PageHeader title={t("adminSpecs.title")} subtitle={idea.title} />
      {!spec || !activeDoc ? (
        <p className="text-sm text-[var(--ih-muted)]">{t("adminSpecs.empty")}</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-3">
            <p className="mb-2 text-[10px] font-bold uppercase text-[var(--ih-muted)]">{t("adminSpecs.tree")}</p>
            <ul className="space-y-1">
              {documents.map((doc) => (
                <li key={doc.id}>
                  <button
                    type="button"
                    onClick={() => setDocId(doc.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs font-semibold ${
                      activeDoc.id === doc.id
                        ? "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]"
                        : "text-[var(--ih-muted)]"
                    }`}
                  >
                    <FileText className="size-3.5 shrink-0" aria-hidden />
                    {doc.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <article className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-4">
            <h2 className="text-sm font-bold text-[var(--ih-text)]">{activeDoc.title}</h2>
            <pre className="mt-4 max-h-[70vh] overflow-auto whitespace-pre-wrap rounded-lg bg-[var(--ih-bg)] p-4 text-xs leading-relaxed text-[var(--ih-text)]">
              {activeDoc.content}
            </pre>
          </article>
        </div>
      )}
    </InnovationHubLayout>
  );
}