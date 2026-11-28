import { Bot, GripVertical, Send, User } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { ideaService } from "@/services/ideaService";
import { interviewService } from "@/services/interviewService";
import { requirementService } from "@/services/requirementService";

import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { IhTextAreaField } from "../components/shared/ih-form-fields";
import { PageHeader } from "../components/shared/PageHeader";
import { useCollaboratorId } from "../hooks/use-collaborator-id";
import { useDemoCatalog } from "../hooks/use-demo-catalog";

const MIN_LEFT = 35;
const MAX_LEFT = 75;
const TYPING_MS = 1400;

export function InterviewPage() {
  const { t } = useTranslation("innovationHub");
  const { ideaId } = useParams<{ ideaId: string }>();
  const collaboratorId = useCollaboratorId();
  const idea = ideaId ? ideaService.getById(ideaId) : undefined;
  const messages = useDemoCatalog((s) =>
    ideaId
      ? s.chatMessages
          .filter((m) => m.ideaId === ideaId)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      : [],
  );
  const requirements = ideaId ? requirementService.listByIdea(ideaId) : [];
  const readiness = ideaId ? requirementService.getReadiness(ideaId) : undefined;
  const [leftPct, setLeftPct] = useState(60);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [pendingUserText, setPendingUserText] = useState<string | null>(null);
  const [docTab, setDocTab] = useState<"maturity" | "requirements">("maturity");
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, pendingUserText]);

  const onPointerMove = useCallback((e: PointerEvent) => {
    if (!dragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setLeftPct(Math.min(MAX_LEFT, Math.max(MIN_LEFT, pct)));
  }, []);

  const onPointerUp = useCallback(() => {
    dragging.current = false;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  }, [onPointerMove]);

  function startDrag() {
    dragging.current = true;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }

  function send() {
    const text = draft.trim();
    if (!text || !ideaId || typing) return;
    setDraft("");
    setPendingUserText(text);
    setTyping(true);
    window.setTimeout(() => {
      interviewService.sendMessage(ideaId, text, collaboratorId);
      setPendingUserText(null);
      setTyping(false);
    }, TYPING_MS);
  }

  function onComposerKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  if (!idea || !ideaId) {
    return (
      <InnovationHubLayout>
        <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
      </InnovationHubLayout>
    );
  }

  const maturity = readiness?.functionalCompleteness ?? 0;

  return (
    <InnovationHubLayout className="flex min-h-0 w-full flex-1 flex-col">
      <PageHeader title={t("interview.pageTitle")} subtitle={idea.title} />
      <p className="mb-4 text-xs text-[var(--ih-amber)]">{t("interview.demoDisclaimer")}</p>

      <div
        ref={containerRef}
        className="flex min-h-[min(72vh,640px)] flex-1 overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]"
      >
        <section
          className="flex min-w-0 flex-col border-r border-[var(--ih-border)]"
          style={{ width: `${leftPct}%` }}
        >
          <header className="border-b border-[var(--ih-border)] px-4 py-3 text-sm font-semibold text-[var(--ih-text)]">
            {t("interview.chatTitle")}
          </header>
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg) => (
              <ChatBubble key={msg.id} role={msg.role} content={msg.content} />
            ))}
            {pendingUserText ? <ChatBubble role="USER" content={pendingUserText} /> : null}
            {typing ? <TypingIndicator label={t("interview.agentTyping")} /> : null}
          </div>
          <footer className="border-t border-[var(--ih-border)] p-3">
            <ChatComposer
              value={draft}
              onChange={setDraft}
              onKeyDown={onComposerKeyDown}
              onSend={send}
              placeholder={t("interview.placeholder")}
              disabled={typing}
              hint={t("interview.composerHint")}
            />
          </footer>
        </section>

        <button
          type="button"
          aria-label={t("interview.resize")}
          className="flex w-3 shrink-0 cursor-col-resize items-center justify-center bg-[var(--ih-soft)] text-[var(--ih-muted)] hover:bg-[var(--ih-border)]"
          onPointerDown={startDrag}
        >
          <GripVertical className="size-3" aria-hidden />
        </button>

        <aside className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-[var(--ih-border)] px-4 py-3">
            <h2 className="text-sm font-semibold text-[var(--ih-text)]">{t("interview.liveDocTitle")}</h2>
            <div className="mt-2 flex gap-2">
              {(["maturity", "requirements"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDocTab(key)}
                  className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase ${
                    docTab === key ? "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]" : "text-[var(--ih-muted)]"
                  }`}
                >
                  {t(`interview.docTab.${key}`)}
                </button>
              ))}
            </div>
          </header>
          <div className="flex-1 overflow-y-auto p-4 text-sm">
            {docTab === "maturity" ? (
              <div className="mb-4">
                  <p className="text-xs text-[var(--ih-muted)]">{t("interview.maturityLabel")}</p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--ih-soft)]">
                    <div
                      className="h-full rounded-full bg-[var(--ih-brand)] transition-all"
                      style={{ width: `${maturity}%` }}
                    />
                  </div>
                  <p className="mt-1 text-lg font-bold text-[var(--ih-text)]">{maturity}%</p>
                  {readiness ? (
                    <ul className="mt-4 space-y-1 text-xs text-[var(--ih-muted)]">
                      <li>
                        {t("interview.functional")}: {readiness.functionalCompleteness}%
                      </li>
                      <li>
                        {t("interview.nonFunctional")}: {readiness.nonFunctionalCompleteness}%
                      </li>
                      <li>
                        {t("interview.openQuestions")}: {readiness.openQuestions}
                      </li>
                    </ul>
                  ) : null}
              </div>
            ) : (
              <ul className="space-y-2">
                {requirements.length === 0 ? (
                  <li className="text-[var(--ih-muted)]">{t("ideaDetail.noRequirements")}</li>
                ) : (
                  requirements.map((req) => (
                    <li key={req.id} className="rounded-lg border border-[var(--ih-border)] p-2 text-xs">
                      <strong className="text-[var(--ih-text)]">{req.code}</strong> {req.title}
                    </li>
                  ))
                )}
              </ul>
            )}
            <Link
              to={innovationPaths.collaborator.ideaRequirements(ideaId)}
              className="mt-4 inline-block text-xs font-semibold text-[var(--ih-brand)]"
            >
              {t("ideaDetail.viewAllRequirements")}
            </Link>
          </div>
        </aside>
      </div>
    </InnovationHubLayout>
  );
}

function ChatBubble({ role, content }: { role: string; content: string }) {
  const isUser = role === "USER";
  return (
    <div className={`flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser ? (
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]">
          <Bot className="size-4" aria-hidden />
        </span>
      ) : null}
      <p
        className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
          isUser
            ? "bg-[var(--ih-brand)] text-white"
            : "border border-[var(--ih-border)] bg-[var(--ih-bg)] text-[var(--ih-text)]"
        }`}
      >
        {content}
      </p>
      {isUser ? (
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--ih-soft)] text-[var(--ih-muted)]">
          <User className="size-4" aria-hidden />
        </span>
      ) : null}
    </div>
  );
}

function TypingIndicator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-[var(--ih-muted)]">
      <Bot className="size-4 text-[var(--ih-brand)]" aria-hidden />
      <span className="flex gap-1">
        <span className="size-1.5 animate-bounce rounded-full bg-[var(--ih-brand)] [animation-delay:0ms]" />
        <span className="size-1.5 animate-bounce rounded-full bg-[var(--ih-brand)] [animation-delay:150ms]" />
        <span className="size-1.5 animate-bounce rounded-full bg-[var(--ih-brand)] [animation-delay:300ms]" />
      </span>
      {label}
    </div>
  );
}

function ChatComposer({
  value,
  onChange,
  onKeyDown,
  onSend,
  placeholder,
  disabled,
  hint,
}: {
  value: string;
  onChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  placeholder: string;
  disabled: boolean;
  hint: string;
}) {
  return (
    <div>
      <div className="flex gap-2">
        <IhTextAreaField
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          isDisabled={disabled}
          rows={2}
          className="min-h-[44px] flex-1 resize-none"
        />
        <button
          type="button"
          disabled={disabled || !value.trim()}
          onClick={onSend}
          className="grid size-11 shrink-0 place-items-center rounded-lg bg-[var(--ih-brand)] text-white disabled:opacity-40"
          aria-label="Enviar"
        >
          <Send className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mt-1 text-[10px] text-[var(--ih-subtle)]">{hint}</p>
    </div>
  );
}