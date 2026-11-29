import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { Requirement } from "@/features/innovation-hub/domain/types";

import { RequirementBusinessRulesSection } from "./RequirementDetailSections";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock("@/services/businessRuleService", () => ({
  businessRuleService: {},
}));

vi.mock("@/services/requirementService", () => ({
  useInvalidateRequirements: () => () => undefined,
}));

const detail: Requirement = {
  id: "req-1",
  ideaId: "idea-1",
  code: "RF-001",
  title: "T",
  summary: "S",
  module: "mod-1",
  category: "FUNCTIONAL",
  status: "IDENTIFIED",
  currentVersionId: "ver-1",
  updatedAt: new Date().toISOString(),
};

describe("RequirementBusinessRulesSection", () => {
  it("rn_buttons_owner_only", () => {
    const { rerender } = render(
      <RequirementBusinessRulesSection detail={detail} rules={[]} canMutate={false} />,
    );
    expect(screen.queryByText("requirements.drawer.addRule")).toBeNull();
    rerender(<RequirementBusinessRulesSection detail={detail} rules={[]} canMutate />);
    expect(screen.getByText("requirements.drawer.addRule")).toBeTruthy();
  });
});