import type { AuditEvent } from "@/features/innovation-hub/domain/types";

import { isIdeaChangeArea, type IdeaChangeArea } from "../domain/audit";

export function listAuditEventsForIdea(events: AuditEvent[], ideaId: string): AuditEvent[] {
  return events.filter(
    (event) =>
      (event.entityType === "InnovationIdea" && event.entityId === ideaId) ||
      event.metadata?.ideaId === ideaId,
  );
}

export function resolveIdeaChangeArea(event: AuditEvent): IdeaChangeArea {
  const fromMeta = event.metadata?.changeArea;
  if (fromMeta && isIdeaChangeArea(fromMeta)) {
    return fromMeta;
  }

  switch (event.action) {
    case "CREATED":
    case "IDEA_UPDATED":
      return "DESCRIPTION";
    case "SPECIFICATION_GENERATED":
      return "SPECIFICATION";
    case "PROTOTYPE_PUBLISHED":
      return "PROTOTYPE";
    case "APPROVED":
    case "REJECTED":
      return "APPROVAL";
    case "STATUS_CHANGED":
      return "STATUS";
    case "SENT":
      return "INTERVIEW";
    case "BUSINESS_RULE_LINKED":
      return "BUSINESS_RULES";
    case "ACCEPTANCE_UPDATED":
      return "ACCEPTANCE_CRITERIA";
    case "ATTACHMENT_ADDED":
      return "ATTACHMENT";
    case "READINESS_UPDATED":
      return "READINESS";
    default:
      return "REQUIREMENTS";
  }
}