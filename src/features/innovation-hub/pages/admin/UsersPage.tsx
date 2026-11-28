import { UserRound } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

import { env } from "@/config/env";
import type { User } from "@/features/innovation-hub/domain/types";
import { departmentService } from "@/services/departmentService";
import { userQueryKeys, userService } from "@/services/userService";

import { UserInviteDrawer } from "../../components/admin/UserInviteDrawer";
import { IhSelectField, IhTextField } from "../../components/shared/ih-form-fields";
import { InnovationHubLayout } from "../../components/InnovationHubLayout";
import { PageHeader } from "../../components/shared/PageHeader";
import { PanelNewButton } from "../../components/shared/PanelNewButton";

export function UsersPage() {
  const { t } = useTranslation("innovationHub");
  const queryClient = useQueryClient();
  const departments = departmentService.useList();
  const users = userService.useListWithStatus();
  const [editing, setEditing] = useState<User | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  function save() {
    if (!editing) return;
    userService.upsert(editing);
    setEditing(null);
  }

  function onInvited() {
    if (!env.useMockApi) {
      void queryClient.invalidateQueries({ queryKey: userQueryKeys.list() });
    }
  }

  return (
    <InnovationHubLayout>
      <PageHeader
        title={t("adminUsers.title")}
        subtitle={t("adminUsers.subtitle")}
        actions={
          env.useMockApi ? null : (
            <PanelNewButton label={t("adminUsers.inviteButton")} onClick={() => setInviteOpen(true)} />
          )
        }
      />
      <div className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--ih-bg)] text-[10px] uppercase text-[var(--ih-muted)]">
            <tr>
              <th className="px-4 py-3">{t("adminUsers.name")}</th>
              <th className="px-4 py-3">{t("adminUsers.email")}</th>
              <th className="px-4 py-3">{t("form.department")}</th>
              <th className="px-4 py-3">{t("adminUsers.profile")}</th>
              <th className="px-4 py-3">{t("adminUsers.status")}</th>
              {env.useMockApi ? <th className="px-4 py-3" /> : null}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const dept = departments.find((d) => d.id === user.departmentId);
              const apiStatus = "apiStatus" in user ? user.apiStatus : undefined;
              const statusLabel =
                apiStatus === "PENDING_INVITE"
                  ? t("adminUsers.statusPendingInvite")
                  : user.status === "ACTIVE"
                    ? t("adminUsers.statusActive")
                    : t("adminUsers.statusInactive");
              return (
                <tr key={user.id} className="border-t border-[var(--ih-border)]">
                  <td className="px-4 py-3 font-medium text-[var(--ih-text)]">{user.name}</td>
                  <td className="px-4 py-3 text-[var(--ih-muted)]">{user.email}</td>
                  <td className="px-4 py-3">{dept?.name}</td>
                  <td className="px-4 py-3">{user.profile}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        apiStatus === "PENDING_INVITE"
                          ? "rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-200"
                          : "text-[var(--ih-muted)]"
                      }
                    >
                      {statusLabel}
                    </span>
                  </td>
                  {env.useMockApi ? (
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...user })}
                        className="text-xs font-semibold text-[var(--ih-brand)]"
                      >
                        {t("adminUsers.edit")}
                      </button>
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!env.useMockApi ? (
        <UserInviteDrawer
          open={inviteOpen}
          onOpenChange={setInviteOpen}
          departments={departments}
          onInvited={onInvited}
        />
      ) : null}
      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            className="w-full max-w-md rounded-xl bg-[var(--ih-panel)] p-6"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <UserRound className="size-6 text-[var(--ih-brand)]" aria-hidden />
            <h2 className="mt-2 text-lg font-bold">{editing.name}</h2>
            <div className="mt-4">
              <IhTextField
                label={t("adminUsers.name")}
                value={editing.name}
                onChange={(name) => setEditing({ ...editing, name })}
              />
            </div>
            <IhSelectField
              label={t("adminUsers.profile")}
              value={editing.profile}
              onChange={(profile) =>
                setEditing({
                  ...editing,
                  profile: profile as User["profile"],
                })
              }
              options={(["COLLABORATOR", "ADMIN", "ARCHITECT", "EXECUTIVE"] as const).map((p) => ({
                id: p,
                label: p,
              }))}
              className="mt-3"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg border px-4 py-2 text-sm">
                {t("form.cancel")}
              </button>
              <button type="submit" className="rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white">
                {t("adminDepartments.save")}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </InnovationHubLayout>
  );
}