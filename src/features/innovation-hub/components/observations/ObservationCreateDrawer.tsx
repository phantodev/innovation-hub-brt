import { Drawer, Switch, SwitchGroup } from "@heroui/react";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  OBSERVATION_APPROVER_PROFILES,
  type ObservationApproverProfile,
} from "@/features/innovation-hub/domain/idea-observation";
import { runCrudMutation } from "@/lib/crud-toast";
import {
  ideaObservationService,
  useInvalidateIdeaObservations,
} from "@/services/ideaObservationService";

import { IhTextAreaField, IhTextField } from "../shared/ih-form-fields";

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-2xl flex-col gap-0 overflow-hidden !p-0";

const EMPTY_APPROVERS = Object.fromEntries(
  OBSERVATION_APPROVER_PROFILES.map((p) => [p, false]),
) as Record<ObservationApproverProfile, boolean>;

type Props = {
  ideaId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ObservationCreateDrawer({ ideaId, open, onOpenChange }: Props) {
  const { t } = useTranslation("innovationHub");
  const invalidate = useInvalidateIdeaObservations();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [approvers, setApprovers] = useState(EMPTY_APPROVERS);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setDescription("");
    setApprovers({ ...EMPTY_APPROVERS });
    setError(null);
  }, [open]);

  function setApprover(profile: ObservationApproverProfile, enabled: boolean) {
    setApprovers((prev) => ({ ...prev, [profile]: enabled }));
  }

  async function handleSave() {
    if (!title.trim() || !description.trim()) {
      setError(t("ideaObservations.create.validation"));
      return;
    }
    const requiredProfiles = OBSERVATION_APPROVER_PROFILES.filter((p) => approvers[p]);

    setSaving(true);
    setError(null);
    const result = await runCrudMutation(t, {
      domain: "ideaObservations",
      action: "created",
      run: async () => {
        await ideaObservationService.create(ideaId, {
          title: title.trim(),
          description: description.trim(),
          requiredProfiles,
        });
        invalidate(ideaId);
      },
      onSuccess: () => onOpenChange(false),
    });
    setSaving(false);
    if (!result.ok) return;
  }

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className={DIALOG_CLASS} aria-label={t("ideaObservations.create.title")}>
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {t("ideaObservations.create.title")}
                  </Drawer.Heading>
                  <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideaObservations.create.subtitle")}</p>
                </div>
                <Drawer.CloseTrigger />
              </div>
            </Drawer.Header>

            <Drawer.Body className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface)] px-6 py-5">
              <form
                className="flex flex-col gap-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSave();
                }}
              >
                <IhTextField
                  label={t("ideaObservations.create.titleLabel")}
                  value={title}
                  onChange={setTitle}
                  autoFocus
                />
                <IhTextAreaField
                  label={t("ideaObservations.create.descriptionLabel")}
                  value={description}
                  onChange={setDescription}
                  rows={8}
                  className="min-h-[9rem]"
                />

                <div>
                  <p className="text-sm font-semibold text-[var(--ih-text)]">
                    {t("ideaObservations.create.approvalLabel")}
                  </p>
                  <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("ideaObservations.create.approvalHint")}</p>
                  <SwitchGroup className="mt-4 flex w-full flex-col gap-1">
                    {OBSERVATION_APPROVER_PROFILES.map((profile) => {
                      const label = t(`ideaObservations.approverSwitches.${profile}`);
                      return (
                        <div
                          key={profile}
                          className="flex w-full items-center justify-between gap-4 rounded-lg px-1 py-2.5"
                        >
                          <span className="min-w-0 flex-1 text-left text-sm text-[var(--ih-text)]">
                            {label}
                          </span>
                          <Switch
                            aria-label={label}
                            className="shrink-0"
                            isSelected={approvers[profile]}
                            onChange={(enabled) => setApprover(profile, enabled)}
                          >
                            <Switch.Content>
                              <Switch.Control>
                                <Switch.Thumb />
                              </Switch.Control>
                            </Switch.Content>
                          </Switch>
                        </div>
                      );
                    })}
                  </SwitchGroup>
                  {!OBSERVATION_APPROVER_PROFILES.some((p) => approvers[p]) ? (
                    <p className="mt-3 text-xs text-[var(--ih-muted)]">
                      {t("ideaObservations.create.noApproversHint")}
                    </p>
                  ) : null}
                </div>

                {error ? <p className="text-sm text-rose-600">{error}</p> : null}
              </form>
            </Drawer.Body>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--ih-border)] bg-[var(--surface)] px-6 py-4">
              <button
                type="button"
                className="rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold text-[var(--ih-text)] hover:bg-[var(--ih-panel)]"
                onClick={() => onOpenChange(false)}
              >
                {t("form.cancel")}
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                onClick={() => void handleSave()}
                disabled={saving}
              >
                <Save className="size-4" aria-hidden />
                {saving ? t("ideas.createDrawer.saving") : t("ideaObservations.create.save")}
              </button>
            </div>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}