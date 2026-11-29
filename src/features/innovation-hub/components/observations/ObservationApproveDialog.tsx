import { AlertDialog, Button } from "@heroui/react";
import { useTranslation } from "react-i18next";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  observationTitle: string;
  onConfirm: () => void | Promise<void | boolean>;
};

export function ObservationApproveDialog({
  isOpen,
  onOpenChange,
  observationTitle,
  onConfirm,
}: Props) {
  const { t } = useTranslation("innovationHub");

  async function handleConfirm() {
    const result = await Promise.resolve(onConfirm());
    if (result !== false) {
      onOpenChange(false);
    }
  }

  return (
    <AlertDialog>
      <AlertDialog.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="nexu-alert-dialog-surface w-full max-w-md">
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="warning" />
              <AlertDialog.Heading>{t("ideaObservations.approveModal.title")}</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-sm leading-relaxed text-pretty">
                {t("ideaObservations.approveModal.body", { title: observationTitle })}
              </p>
              <p className="mt-3 text-sm font-medium text-[var(--ih-text)]">
                {t("ideaObservations.approveModal.irreversible")}
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                {t("form.cancel")}
              </Button>
              <Button variant="primary" onPress={handleConfirm}>
                {t("ideaObservations.approveModal.confirm")}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}