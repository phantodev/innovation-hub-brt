import { useState } from "react";
import { useTranslation } from "react-i18next";

import { approvalService } from "@/services/approvalService";

import { IhTextAreaField } from "../../components/shared/ih-form-fields";
import { DEMO_ADMIN_USER_ID } from "../../hooks/use-collaborator-id";

type ApprovalModalProps = {
  ideaId: string;
  ideaTitle: string;
  onClose: () => void;
  onDone: () => void;
};

export function ApprovalModal({ ideaId, ideaTitle, onClose, onDone }: ApprovalModalProps) {
  const { t } = useTranslation("innovationHub");
  const [notes, setNotes] = useState("");
  const [mode, setMode] = useState<"approve" | "reject">("approve");

  function confirm() {
    if (mode === "approve") approvalService.approve(ideaId, DEMO_ADMIN_USER_ID, notes || undefined);
    else approvalService.reject(ideaId, DEMO_ADMIN_USER_ID, notes || undefined);
    onDone();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal
        aria-labelledby="approval-modal-title"
        className="w-full max-w-md rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-6 shadow-xl"
      >
        <h2 id="approval-modal-title" className="text-lg font-bold text-[var(--ih-text)]">
          {t("adminApprovals.modalTitle")}
        </h2>
        <p className="mt-1 text-sm text-[var(--ih-muted)]">{ideaTitle}</p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setMode("approve")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              mode === "approve" ? "bg-[var(--ih-green-soft)] text-[var(--ih-green)]" : "bg-[var(--ih-soft)]"
            }`}
          >
            {t("adminIdeaDetail.approve")}
          </button>
          <button
            type="button"
            onClick={() => setMode("reject")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              mode === "reject" ? "bg-[var(--ih-red-soft,#fde8e8)] text-[var(--ih-red,#b42318)]" : "bg-[var(--ih-soft)]"
            }`}
          >
            {t("adminIdeaDetail.reject")}
          </button>
        </div>
        <div className="mt-4">
          <IhTextAreaField
            label={t("adminIdeaDetail.notesPlaceholder")}
            value={notes}
            onChange={setNotes}
            placeholder={t("adminIdeaDetail.notesPlaceholder")}
            rows={3}
          />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm font-semibold">
            {t("form.cancel")}
          </button>
          <button
            type="button"
            onClick={confirm}
            className="rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white"
          >
            {t("adminApprovals.confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}