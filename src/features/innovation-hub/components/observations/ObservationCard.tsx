import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  observationNeedsMyApproval,
  type IdeaObservation,
} from "@/features/innovation-hub/domain/idea-observation";
import type { UserProfile } from "@/features/innovation-hub/domain/types";
import { formatDateTime } from "@/features/innovation-hub/utils/format-date";

type Props = {
  observation: IdeaObservation;
  ideaSubmitterId: string;
  onApprove: (observation: IdeaObservation) => void;
};

function profileLabel(t: (k: string) => string, profile: UserProfile): string {
  return t(`ideaObservations.profiles.${profile}`);
}

export function ObservationCard({ observation, ideaSubmitterId, onApprove }: Props) {
  const { t } = useTranslation("innovationHub");
  const { session } = useAuth();
  const [open, setOpen] = useState(false);

  const userId = session?.user?.id ?? "";
  const userProfile = (session?.user?.profile ?? "COLLABORATOR") as UserProfile;

  const showApprove = observationNeedsMyApproval(
    userId,
    userProfile,
    ideaSubmitterId,
    observation,
  );

  return (
    <article className="overflow-hidden rounded-lg border border-[var(--ih-border)] bg-[var(--surface)]">
      <button
        type="button"
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-[var(--ih-panel)]"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--ih-text)]">
          {observation.title}
        </span>
        <time className="shrink-0 text-xs text-[var(--ih-muted)]" dateTime={observation.createdAt}>
          {formatDateTime(observation.createdAt)}
        </time>
        <ChevronDown
          className={`size-4 shrink-0 text-[var(--ih-muted)] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open ? (
        <div className="border-t border-[var(--ih-border)] px-4 pb-4 pt-3">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--ih-text)]">
            {observation.description}
          </p>

          {showApprove ? (
            <div className="mt-4">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
                onClick={() => onApprove(observation)}
              >
                <Check className="size-4 shrink-0" aria-hidden />
                {t("ideaObservations.approveButton")}
              </button>
            </div>
          ) : null}

          <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-[var(--ih-muted)]">
            {t("ideaObservations.timelineTitle")}
          </p>

          {observation.approvalSlots.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--ih-muted)]">{t("ideaObservations.noApprovalRequired")}</p>
          ) : (
            <ul className="mt-3 space-y-3 border-l-2 border-[var(--ih-border)] pl-4">
              {observation.approvalSlots.map((slot) => (
                <li key={slot.requiredProfile} className="relative">
                  <span
                    className={`absolute -left-[1.35rem] top-1 size-2 rounded-full ${
                      slot.status === "APPROVED"
                        ? "bg-emerald-500"
                        : slot.status === "REJECTED"
                          ? "bg-rose-500"
                          : "bg-amber-400"
                    }`}
                  />
                  <div className="text-sm font-semibold text-[var(--ih-text)]">
                    {profileLabel(t, slot.requiredProfile)}
                    {slot.actorDisplayName ? ` · ${slot.actorDisplayName}` : ""}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--ih-muted)]">
                    {slot.actedAt
                      ? formatDateTime(slot.actedAt)
                      : t("ideaObservations.slotPending")}
                  </div>
                  <span
                    className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[0.65rem] font-bold uppercase ${
                      slot.status === "APPROVED"
                        ? "bg-emerald-100 text-emerald-800"
                        : slot.status === "REJECTED"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {t(`ideaObservations.slotStatus.${slot.status}`)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </article>
  );
}