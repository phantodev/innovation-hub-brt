import { Drawer } from "@heroui/react";
import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Department, UserProfile } from "@/features/innovation-hub/domain/types";
import type { CreateInviteResult } from "@/services/adapters/http/users.api";
import { userService } from "@/services/userService";

import { IhSelectField, IhTextField } from "../shared/ih-form-fields";

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-lg flex-col gap-0 overflow-hidden !p-0";

const PROFILES: UserProfile[] = ["COLLABORATOR", "ADMIN", "ARCHITECT", "EXECUTIVE"];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departments: Pick<Department, "id" | "name">[];
  onInvited?: () => void;
};

export function UserInviteDrawer({ open, onOpenChange, departments, onInvited }: Props) {
  const { t } = useTranslation("innovationHub");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [profile, setProfile] = useState<UserProfile>("COLLABORATOR");
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreateInviteResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open && departments.length > 0 && !departmentId) {
      setDepartmentId(departments[0].id);
    }
  }, [open, departments, departmentId]);

  useEffect(() => {
    if (!open) {
      setEmail("");
      setName("");
      setProfile("COLLABORATOR");
      setError(null);
      setResult(null);
      setCopied(false);
    }
  }, [open]);

  const profileOptions = useMemo(
    () => PROFILES.map((id) => ({ id, label: id })),
    [],
  );

  const deptOptions = useMemo(
    () => departments.map((d) => ({ id: d.id, label: d.name })),
    [departments],
  );

  async function submitInvite() {
    setError(null);
    setPending(true);
    try {
      const invite = await userService.createInvite({
        email: email.trim(),
        name: name.trim() || undefined,
        profile,
        departmentId,
      });
      setResult(invite);
      onInvited?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("adminUsers.inviteError"));
    } finally {
      setPending(false);
    }
  }

  async function copyLink() {
    if (!result?.inviteLink) return;
    await navigator.clipboard.writeText(result.inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className={DIALOG_CLASS} aria-label={t("adminUsers.inviteTitle")}>
            <Drawer.Header className="shrink-0 border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-2">
                  <Mail className="size-5 shrink-0 text-[var(--ih-brand)]" aria-hidden />
                  <Drawer.Heading className="text-left text-lg font-semibold text-[var(--ih-text)]">
                    {t("adminUsers.inviteTitle")}
                  </Drawer.Heading>
                </div>
                <Drawer.CloseTrigger />
              </div>
            </Drawer.Header>

            <Drawer.Body className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface)] px-6 py-5">
              {result ? (
                <div className="space-y-4">
                  <p className="text-sm text-[var(--ih-muted)]">{t("adminUsers.inviteLinkHelp")}</p>
                  <div className="rounded-lg border border-[var(--ih-border)] bg-[var(--ih-bg)] p-3">
                    <p className="break-all font-mono text-xs text-[var(--ih-text)]">{result.inviteLink}</p>
                  </div>
                  <p className="text-xs text-[var(--ih-muted)]">
                    {t("adminUsers.inviteExpires", {
                      date: new Date(result.expiresAt).toLocaleString(),
                    })}
                  </p>
                  <button
                    type="button"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                    onClick={() => void copyLink()}
                  >
                    {copied ? (
                      <>
                        <Check className="size-4" aria-hidden />
                        {t("adminUsers.inviteCopied")}
                      </>
                    ) : (
                      <>
                        <Copy className="size-4" aria-hidden />
                        {t("adminUsers.inviteCopy")}
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <form
                  id="user-invite-form"
                  className="flex flex-col gap-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submitInvite();
                  }}
                >
                  <IhTextField label={t("adminUsers.email")} value={email} onChange={setEmail} />
                  <IhTextField label={t("adminUsers.name")} value={name} onChange={setName} />
                  <IhSelectField
                    label={t("adminUsers.profile")}
                    value={profile}
                    onChange={(v) => setProfile(v as UserProfile)}
                    options={profileOptions}
                  />
                  <IhSelectField
                    label={t("form.department")}
                    value={departmentId}
                    onChange={setDepartmentId}
                    options={deptOptions}
                  />
                  {error ? (
                    <p className="text-sm text-rose-600" role="alert">
                      {error}
                    </p>
                  ) : null}
                </form>
              )}
            </Drawer.Body>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--ih-border)] bg-[var(--surface)] px-6 py-4">
              {result ? (
                <button
                  type="button"
                  className="rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold text-[var(--ih-text)]"
                  onClick={() => onOpenChange(false)}
                >
                  {t("form.cancel")}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold text-[var(--ih-text)]"
                    onClick={() => onOpenChange(false)}
                  >
                    {t("form.cancel")}
                  </button>
                  <button
                    type="submit"
                    form="user-invite-form"
                    disabled={pending || !email.trim() || !departmentId}
                    className="rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {pending ? "…" : t("adminUsers.inviteSubmit")}
                  </button>
                </>
              )}
            </div>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}