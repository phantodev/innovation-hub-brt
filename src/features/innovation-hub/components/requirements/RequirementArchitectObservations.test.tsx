import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { Requirement } from "@/features/innovation-hub/domain/types";

import { RequirementArchitectObservationsSection } from "./RequirementDetailSections";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock("@/services/requirementService", () => ({
  requirementService: {},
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
  architectComplement: "Nota",
};

describe("RequirementArchitectObservationsSection", () => {
  it("observations_acl_ui", () => {
    const { rerender } = render(
      <RequirementArchitectObservationsSection detail={detail} canEdit={false} readOnly />,
    );
    expect(screen.getByText("requirements.drawer.architectObservations")).toBeTruthy();
    expect(screen.getByText("Nota")).toBeTruthy();
    rerender(<RequirementArchitectObservationsSection detail={detail} canEdit readOnly={false} />);
    expect(screen.getByRole("textbox")).toBeTruthy();
  });
});