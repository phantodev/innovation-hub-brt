import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { DeleteConfirmAlertDialog } from "@/components/ui/DeleteConfirmAlertDialog";
import { IconActionButton } from "@/components/ui/IconActionButton";
import { env } from "@/config/env";
import { isIdeaDeletable } from "@/features/innovation-hub/domain/status";
import type { IdeaListItem } from "@/services/ideaService";
import { ideaService, useInvalidateIdeas } from "@/services/ideaService";

type Props = {
  idea: IdeaListItem;
};

export function IdeaDeleteAction({ idea }: Props) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateIdeas();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!env.useMockApi && !isIdeaDeletable(idea.status)) {
    return null;
  }

  async function handleConfirmDelete() {
    await ideaService.remove(idea.id);
    if (!env.useMockApi) {
      invalidate();
    }
  }

  return (
    <>
      <IconActionButton
        icon={Trash2}
        label={t("table.deleteIdea", { title: idea.title })}
        tone="rose"
        onPress={() => setConfirmOpen(true)}
      />
      <DeleteConfirmAlertDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("table.deleteDialogTitle")}
        description={t("table.deleteConfirm", { title: idea.title })}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />
    </>
  );
}