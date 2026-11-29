import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";

import { InnovationHubLayout } from "../components/InnovationHubLayout";

/** Rota legada — redireciona para a aba Requisitos da ideia. */
export function RequirementsFullPage() {
  const { t } = useTranslation("innovationHub");
  const navigate = useNavigate();
  const { ideaId } = useParams<{ ideaId: string }>();

  useEffect(() => {
    if (ideaId) {
      navigate(`${innovationPaths.collaborator.ideaDetail(ideaId)}?tab=requirements`, { replace: true });
    }
  }, [ideaId, navigate]);

  return (
    <InnovationHubLayout>
      <p className="text-sm text-[var(--ih-muted)]">{t("openSpec.loading")}</p>
    </InnovationHubLayout>
  );
}