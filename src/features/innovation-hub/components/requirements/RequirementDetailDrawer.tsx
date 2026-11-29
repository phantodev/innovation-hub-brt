import { Drawer, Tabs } from "@heroui/react";
import { Calendar, FileStack, Link2, Tag, User } from "lucide-react";
import { useState, type Key, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import type { BusinessRule, Requirement, RequirementVersion } from "@/features/innovation-hub/domain/types";
import { requirementService } from "@/services/requirementService";

import {
  RequirementArchitectObservationsSection,
  RequirementBusinessRulesSection,
  RequirementContentSection,
} from "./RequirementDetailSections";
import { RequirementStatusBadge } from "./RequirementStatusBadge";
import { formatIdeaDate } from "../../utils/format-date";
import {
  deriveRequirementPriority,
  parseAcceptanceCriteria,
  parseRequirementDependencies,
  parseRequirementContent,
  parseRequirementNotes,
  type AcceptanceOwner,
} from "../../utils/requirement-detail-content";

type Props = {
  detail: Requirement | undefined;
  version: RequirementVersion | undefined;
  rules: BusinessRule[];
  moduleLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canMutateContent: boolean;
  canEditObservations: boolean;
  canMutateRules: boolean;
};

const ACCEPTANCE_OWNER_CLASS: Record<AcceptanceOwner, string> = {
  BUSINESS_OWNER: "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]",
  ROBOT: "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]",
  ARCHITECT: "bg-[var(--ih-blue-soft)] text-[var(--ih-blue)]",
  PRODUCT_MANAGER: "bg-[var(--ih-green-soft)] text-[var(--ih-green)]",
};

const PRIORITY_CLASS: Record<ReturnType<typeof deriveRequirementPriority>, string> = {
  HIGH: "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]",
  MEDIUM: "bg-[var(--ih-soft)] text-[var(--ih-muted)]",
  LOW: "bg-[var(--field-inset)] text-[var(--ih-subtle)] ring-1 ring-[var(--ih-border)]",
};

const DIALOG_CLASS =
  "ih-requirement-drawer flex h-full max-h-[100dvh] w-full max-w-3xl flex-col gap-0 overflow-hidden !p-0";

export function RequirementDetailDrawer({
  detail,
  version,
  rules,
  moduleLabel,
  open,
  onOpenChange,
  canMutateContent,
  canEditObservations,
  canMutateRules,
}: Props) {
  const { t } = useTranslation("innovationHub");
  const [sectionTab, setSectionTab] = useState<Key | null>(null);

  if (!detail) {
    return (
      <Drawer>
        <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
          <Drawer.Content placement="right">
            <Drawer.Dialog className={DIALOG_CLASS}>
              <Drawer.Header className="flex-row items-center justify-between gap-4 border-b border-[var(--ih-border)] px-6 py-5">
                <Drawer.Heading className="text-base font-semibold text-[var(--ih-text)]">
                  {t("requirements.drawerTitle")}
                </Drawer.Heading>
                <Drawer.CloseTrigger />
              </Drawer.Header>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
    );
  }

  const priority = deriveRequirementPriority(detail.code);
  const parsed = version ? parseRequirementContent(version.content) : { sections: {}, fallbackParagraphs: [] };
  const description =
    parsed.sections["DESCRIÇÃO"] ??
    parsed.sections["DESCRICAO"] ??
    parsed.fallbackParagraphs;
  const criteria = parseAcceptanceCriteria(
    parsed.sections["CRITÉRIOS"] ?? parsed.sections["CRITERIOS"] ?? [],
  );
  const dependencies = parseRequirementDependencies(
    parsed.sections["DEPENDÊNCIAS"] ?? parsed.sections["DEPENDENCIAS"] ?? [],
  );
  const ideaRequirements = requirementService.listByIdea(detail.ideaId);
  const notes = parseRequirementNotes(parsed.sections["NOTAS"] ?? []);
  const author = version?.authorUserId ? requirementService.getUser(version.authorUserId) : undefined;
  const showSummary = description.length === 0 || !summaryRepeatsDescription(detail.summary, description);
  const sectionId = (key: string) => `requirement-${detail.id}-${key}`;

  const blocks: Array<{ id: string; title: string; body: ReactNode }> = [];

  if (description.length > 0) {
    blocks.push({
      id: sectionId("description"),
      title: t("requirements.drawer.description"),
      body: (
        <div className="space-y-3 text-sm leading-7 text-[var(--ih-text)]">
          {description.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      ),
    });
  }

  if (criteria.length > 0) {
    blocks.push({
      id: sectionId("acceptance"),
      title: t("requirements.drawer.acceptance"),
      body: (
        <ol className="m-0 list-none">
          {criteria.map((item, index) => (
            <li
              key={`${item.owner}-${item.text}`}
              className="flex items-start gap-3 border-b border-[var(--ih-border)] py-3 text-sm leading-6 text-[var(--ih-text)] last:border-b-0"
            >
              <span className="mt-0.5 w-5 shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--ih-brand)]">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">{item.text}</span>
              <span
                className={`inline-flex shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold leading-5 ${ACCEPTANCE_OWNER_CLASS[item.owner]}`}
              >
                {t(`requirements.drawer.acceptanceOwner.${item.owner}`)}
              </span>
            </li>
          ))}
        </ol>
      ),
    });
  }

  if (dependencies.length > 0) {
    blocks.push({
      id: sectionId("dependencies"),
      title: t("requirements.drawer.dependencies"),
      body: (
        <ul className="grid gap-3">
          {dependencies.map((dependency) => {
            const required = ideaRequirements.find((item) => item.code === dependency.code);
            return (
              <li
                key={dependency.code}
                className="rounded-xl border border-[var(--ih-border)] bg-[var(--field-inset)] px-4 py-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--ih-brand)]">
                      <Link2 className="size-3.5" aria-hidden />
                      {dependency.code}
                    </p>
                    <p className="mt-1 text-sm font-semibold leading-snug text-[var(--ih-text)]">
                      {required?.title ?? t("requirements.drawer.dependencyMissing")}
                    </p>
                  </div>
                  {required ? (
                    <RequirementStatusBadge status={required.status} className="px-2 py-1 text-xs" />
                  ) : null}
                </div>
                {required ? (
                  <p className="mt-2 text-sm leading-6 text-[var(--ih-muted)]">{required.summary}</p>
                ) : null}
                {required ? (
                  <p className="mt-3 text-xs text-[var(--ih-muted)]">
                    {t("requirements.drawer.dependencyMeta", {
                      module: t(`requirements.modules.${required.module}`),
                      date: formatIdeaDate(required.updatedAt),
                    })}
                  </p>
                ) : null}
                <p className="mt-2 text-sm leading-6 text-[var(--ih-text)]">
                  {dependency.reason
                    ? t("requirements.drawer.dependencyBecause", { reason: dependency.reason })
                    : t("requirements.drawer.dependencyBefore")}
                </p>
              </li>
            );
          })}
        </ul>
      ),
    });
  }

  if (rules.length > 0) {
    blocks.push({
      id: sectionId("rules"),
      title: t("requirements.drawer.linkedRules"),
      body: (
        <ul>
          {rules.map((rule) => (
            <li key={rule.id} className="border-b border-[var(--ih-border)] py-3 last:border-b-0">
              <span className="font-mono text-xs font-semibold text-[var(--ih-brand)]">{rule.code}</span>
              <p className="mt-1 text-sm leading-6 text-[var(--ih-text)]">{rule.description}</p>
            </li>
          ))}
        </ul>
      ),
    });
  }

  if (notes.length > 0) {
    blocks.push({
      id: sectionId("notes"),
      title: t("requirements.drawer.notes"),
      body: (
        <ul className="grid gap-3">
          {notes.map((note, index) => {
            const noteAuthorId = note.authorUserId ?? version?.authorUserId;
            const noteAuthor = noteAuthorId ? requirementService.getUser(noteAuthorId) : undefined;
            const noteAuthorName = noteAuthor?.name ?? author?.name ?? t("requirements.drawer.ownerFallback");
            const noteDate = note.createdAt ?? version?.createdAt ?? detail.updatedAt;
            return (
              <li
                key={`${note.text}-${index}`}
                className="rounded-xl border border-[var(--ih-border)] bg-[var(--field-inset)] px-4 py-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex min-w-0 items-center gap-2 text-sm font-medium text-[var(--ih-text)]">
                    <AuthorAvatar userId={noteAuthorId} name={noteAuthorName} />
                    {noteAuthorName}
                  </span>
                  <time className="shrink-0 text-xs text-[var(--ih-muted)]" dateTime={noteDate}>
                    {formatIdeaDate(noteDate)}
                  </time>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--ih-text)]">{note.text}</p>
              </li>
            );
          })}
        </ul>
      ),
    });
  }

  const activeId = blocks.some((block) => block.id === sectionTab) ? sectionTab : (blocks[0]?.id ?? null);
  const activeBlock = blocks.find((block) => block.id === activeId);

  return (
    <Drawer>
      <Drawer.Backdrop className="ih-requirement-drawer-root" isOpen={open} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className={DIALOG_CLASS} aria-label={detail.code}>
            <Drawer.Header className="border-b border-[var(--ih-border)] bg-[var(--surface)] px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-[var(--ih-brand)]">{detail.code}</p>
                  <Drawer.Heading className="mt-1 text-left text-xl font-semibold leading-snug text-pretty text-[var(--ih-text)]">
                    {detail.title}
                  </Drawer.Heading>
                </div>
                <Drawer.CloseTrigger />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <RequirementStatusBadge status={detail.status} className="px-2 py-1 text-xs" />
                <span
                  className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${PRIORITY_CLASS[priority]}`}
                >
                  {t(`requirements.priority.${priority}`)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ih-muted)]">
                  <Tag className="size-3.5" aria-hidden />
                  {t(`requirements.category.${detail.category}`)}
                </span>
              </div>
            </Drawer.Header>

            <Drawer.Body className="bg-[var(--surface)] px-6 py-5 text-sm text-[var(--ih-muted)]">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-lg bg-[var(--field-inset)] px-4 py-3.5">
                <MetaItem icon={Tag} label={t("requirements.drawer.module")} value={moduleLabel} />
                <MetaItem
                  icon={FileStack}
                  label={t("requirements.drawer.version")}
                  value={t("requirements.drawer.versionValue", { version: version?.version ?? 1 })}
                />
                <MetaItem
                  icon={Calendar}
                  label={t("requirements.drawer.updated")}
                  value={formatIdeaDate(detail.updatedAt)}
                />
                <MetaItem
                  icon={User}
                  label={t("requirements.drawer.owner")}
                  value={author?.name ?? t("requirements.drawer.ownerFallback")}
                />
              </dl>

              {showSummary ? (
                <p className="mt-5 text-sm leading-7 text-[var(--ih-text)]">{detail.summary}</p>
              ) : null}

              {blocks.length > 0 && activeId ? (
                <Tabs
                  orientation="horizontal"
                  selectedKey={activeId}
                  onSelectionChange={setSectionTab}
                  className="nexu-pill-tabs nexu-pill-tabs--menu mt-5 min-w-0 max-w-full"
                >
                  <Tabs.ListContainer>
                    <Tabs.List
                      aria-label={t("requirements.drawerTitle")}
                      className="!inline-flex !w-auto !flex-row !flex-wrap !items-center"
                    >
                      {blocks.map((block) => (
                        <Tabs.Tab key={block.id} id={block.id} className="!w-auto shrink-0">
                          {block.title}
                          <Tabs.Indicator />
                        </Tabs.Tab>
                      ))}
                    </Tabs.List>
                  </Tabs.ListContainer>
                </Tabs>
              ) : null}

              {activeBlock ? <div className="mt-5">{activeBlock.body}</div> : null}

              <RequirementContentSection
                detail={detail}
                version={version}
                canEdit={canMutateContent}
              />
              <RequirementArchitectObservationsSection
                detail={detail}
                canEdit={canEditObservations}
                readOnly={!canEditObservations}
              />
              <RequirementBusinessRulesSection
                detail={detail}
                rules={rules}
                canMutate={canMutateRules}
              />
            </Drawer.Body>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}

const AUTHOR_AVATAR: Record<string, string> = {
  "USR-MARINA":
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=96&h=96&q=80&crop=faces",
  "USR-PAULO":
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=96&h=96&q=80&crop=faces",
  "USR-ANA":
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=96&h=96&q=80&crop=faces",
  "USR-CARLOS":
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=96&h=96&q=80&crop=faces",
  "USR-LUCIA":
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=96&h=96&q=80&crop=faces",
  "USR-ADMIN":
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=96&h=96&q=80&crop=faces",
  "USR-DEMO":
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=96&h=96&q=80&crop=faces",
};

function AuthorAvatar({ userId, name }: { userId?: string; name: string }) {
  const src = userId ? AUTHOR_AVATAR[userId] : undefined;
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--ih-brand-soft)] text-[11px] font-semibold text-[var(--ih-brand)]"
        aria-hidden
      >
        {nameInitials(name)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={28}
      height={28}
      className="size-7 shrink-0 rounded-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function nameInitials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

function summaryRepeatsDescription(summary: string, description: string[]): boolean {
  const first = description[0];
  if (!first) return false;
  const compact = (value: string) => value.toLowerCase().replace(/\s+/g, " ").trim().replace(/[.]+$/u, "");
  const lead = compact(summary);
  if (lead.length < 12) return false;
  return compact(first).includes(lead);
}

function MetaItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Tag;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-xs text-[var(--ih-muted)]">
        <Icon className="size-3.5 shrink-0" aria-hidden />
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-pretty text-[var(--ih-text)]">{value}</dd>
    </div>
  );
}
