import { Building2, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { Department } from "@/features/innovation-hub/domain/types";
import { departmentService } from "@/services/departmentService";

import { IhTextAreaField, IhTextField } from "../../components/shared/ih-form-fields";
import { InnovationHubLayout } from "../../components/InnovationHubLayout";
import { PageHeader } from "../../components/shared/PageHeader";
import { useDemoCatalog } from "../../hooks/use-demo-catalog";

const emptyForm: Omit<Department, "id"> & { id?: string } = {
  name: "",
  description: "",
  ownerUserId: "USR-ADMIN",
  collaboratorCount: 0,
  demandCount: 0,
  status: "ACTIVE",
};

export function DepartmentsPage() {
  const { t } = useTranslation("innovationHub");
  const departments = useDemoCatalog((s) => s.departments);
  const [editing, setEditing] = useState<(typeof emptyForm) | null>(null);

  function save() {
    if (!editing?.name.trim()) return;
    const id = editing.id ?? `DEP-${Date.now()}`;
    departmentService.upsert({
      id,
      name: editing.name,
      description: editing.description,
      ownerUserId: editing.ownerUserId,
      collaboratorCount: editing.collaboratorCount,
      demandCount: editing.demandCount,
      status: editing.status,
    });
    setEditing(null);
  }

  return (
    <InnovationHubLayout>
      <PageHeader
        title={t("adminDepartments.title")}
        subtitle={t("adminDepartments.subtitle")}
        actions={
          <button
            type="button"
            onClick={() => setEditing({ ...emptyForm })}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="size-4" aria-hidden />
            {t("adminDepartments.new")}
          </button>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((dep) => (
          <article
            key={dep.id}
            className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-4"
          >
            <Building2 className="size-5 text-[var(--ih-brand)]" aria-hidden />
            <h2 className="mt-2 font-bold text-[var(--ih-text)]">{dep.name}</h2>
            <p className="mt-1 text-xs text-[var(--ih-muted)]">{dep.description}</p>
            <p className="mt-2 text-[10px] text-[var(--ih-subtle)]">
              {t("adminDepartments.metrics", { collab: dep.collaboratorCount, demands: dep.demandCount })}
            </p>
            <button
              type="button"
              onClick={() => setEditing({ ...dep })}
              className="mt-3 text-xs font-semibold text-[var(--ih-brand)]"
            >
              {t("adminDepartments.edit")}
            </button>
          </article>
        ))}
      </div>
      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            className="w-full max-w-md rounded-xl bg-[var(--ih-panel)] p-6"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <h2 className="text-lg font-bold">{editing.id ? t("adminDepartments.edit") : t("adminDepartments.new")}</h2>
            <div className="mt-4">
              <IhTextField
                label={t("form.title")}
                value={editing.name}
                onChange={(name) => setEditing({ ...editing, name })}
              />
            </div>
            <IhTextAreaField
              className="mt-3"
              label={t("adminDepartments.description")}
              value={editing.description}
              onChange={(description) => setEditing({ ...editing, description })}
              rows={3}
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