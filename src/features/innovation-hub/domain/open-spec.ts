export type OpenSpecScenarioV1 = {
  id: string;
  given: string;
  when: string;
  then: string;
  and: string[];
};

export type OpenSpecRequirementItemV1 = {
  id: string;
  ordinal: number;
  title: string;
  description: string;
  scenarios: OpenSpecScenarioV1[];
};

export type OpenSpecV1 = {
  schemaVersion: 1;
  intention: string;
  scope: string;
  requirements: OpenSpecRequirementItemV1[];
};

export type OpenSpecCompleteness = {
  reqCount: number;
  completeReqs: number;
  percent: number;
  status: "EMPTY" | "DRAFT" | "IN_PROGRESS" | "READY";
};

export function createEmptyOpenSpec(): OpenSpecV1 {
  return { schemaVersion: 1, intention: "", scope: "", requirements: [] };
}

export function newReqId(): string {
  return `req-${crypto.randomUUID()}`;
}

export function newScenarioId(): string {
  return `scn-${crypto.randomUUID()}`;
}

export function createEmptyRequirement(ordinal: number): OpenSpecRequirementItemV1 {
  return {
    id: newReqId(),
    ordinal,
    title: "",
    description: "",
    scenarios: [
      {
        id: newScenarioId(),
        given: "",
        when: "",
        then: "",
        and: [],
      },
    ],
  };
}

export function isRequirementItemComplete(req: OpenSpecRequirementItemV1): boolean {
  if (!req.title.trim() || !req.description.trim()) return false;
  return req.scenarios.some((s) => s.given.trim() && s.when.trim() && s.then.trim());
}

export function computeCompleteness(spec: OpenSpecV1): OpenSpecCompleteness {
  const reqCount = spec.requirements.length;
  const completeReqs = spec.requirements.filter(isRequirementItemComplete).length;
  const percent = reqCount === 0 ? 0 : Math.round((completeReqs / reqCount) * 100);
  const headerOk = spec.intention.trim().length > 0;

  let status: OpenSpecCompleteness["status"] = "EMPTY";
  if (reqCount === 0 && !headerOk) status = "EMPTY";
  else if (!headerOk || reqCount === 0) status = "DRAFT";
  else if (percent < 100) status = "IN_PROGRESS";
  else status = "READY";

  return { reqCount, completeReqs, percent, status };
}

/** Garante payload estável para API (class-validator) e persistência. */
export function normalizeOpenSpec(spec: OpenSpecV1): OpenSpecV1 {
  return {
    schemaVersion: 1,
    intention: spec.intention ?? "",
    scope: spec.scope ?? "",
    requirements: (spec.requirements ?? []).map((req, idx) => ({
      id: req.id,
      ordinal: idx + 1,
      title: req.title ?? "",
      description: req.description ?? "",
      scenarios: (req.scenarios ?? []).map((s) => ({
        id: s.id,
        given: s.given ?? "",
        when: s.when ?? "",
        then: s.then ?? "",
        and: Array.isArray(s.and) ? s.and : [],
      })),
    })),
  };
}

export function validateOpenSpecForSave(spec: OpenSpecV1): string | null {
  if (!spec.intention.trim()) {
    return "OPEN_SPEC_INTENTION_REQUIRED";
  }
  if (spec.requirements.length === 0) {
    return "OPEN_SPEC_NO_REQUIREMENTS";
  }
  for (const req of spec.requirements) {
    const hasPartial =
      req.title.trim() || req.description.trim() || req.scenarios.some((s) => s.given || s.when || s.then);
    if (!hasPartial) continue;
    if (!isRequirementItemComplete(req)) {
      return "OPEN_SPEC_INCOMPLETE";
    }
  }
  const anyComplete = spec.requirements.some(isRequirementItemComplete);
  if (!anyComplete) {
    return "OPEN_SPEC_INCOMPLETE";
  }
  return null;
}