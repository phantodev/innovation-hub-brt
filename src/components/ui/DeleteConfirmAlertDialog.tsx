import { AlertDialog, Button } from "@heroui/react";
import { useTranslation } from "react-i18next";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  /** Retorne `false` para manter o diálogo aberto (ex.: falha na exclusão). */
  onConfirm: () => void | boolean | Promise<void | boolean>;
};

export function DeleteConfirmAlertDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  confirmLabel,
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
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>{title}</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-sm leading-relaxed text-pretty">{description}</p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                {t("form.cancel")}
              </Button>
              <Button variant="danger" onPress={handleConfirm}>
                {confirmLabel ?? t("alertDialog.deleteAction")}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}