export const IDEA_CHANGE_AREAS = [
  "DESCRIPTION",
  "BUSINESS_RULES",
  "PROTOTYPE",
  "REQUIREMENTS",
  "ACCEPTANCE_CRITERIA",
  "SPECIFICATION",
  "INTERVIEW",
  "STATUS",
  "APPROVAL",
  "ATTACHMENT",
  "READINESS",
] as const;

export type IdeaChangeArea = (typeof IDEA_CHANGE_AREAS)[number];

export function isIdeaChangeArea(value: string): value is IdeaChangeArea {
  return (IDEA_CHANGE_AREAS as readonly string[]).includes(value);
}