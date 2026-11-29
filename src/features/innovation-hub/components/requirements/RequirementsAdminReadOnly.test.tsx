import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock("@/config/env", () => ({ env: { useMockApi: true } }));

vi.mock("@/features/innovation-hub/hooks/use-requirement-access", () => ({
  useRequirementAccess: () => ({
    canMutateRf: false,
    canEditObservations: false,
    canMutateRn: false,
    adminOwnerReadOnly: true,
  }),
}));

vi.mock("@/services/requirementService", () => ({
  requirementService: {
    useListByIdea: () => [],
  },
  useInvalidateRequirements: () => () => undefined,
}));

vi.mock("@/services/ideaModuleService", () => ({
  ideaModuleService: {
    useModulesState: () => ({ modules: [], isLoading: false }),
  },
}));

vi.mock("@/services/openSpecService", () => ({
  openSpecService: {
    useSummariesState: () => ({
      summaries: [],
      byModule: new Map(),
      isLoading: false,
    }),
  },
}));

import { IdeaRequirementsTab } from "./IdeaRequirementsTab";

describe("IdeaRequirementsTab admin", () => {
  it("hides_mutations", () => {
    render(<IdeaRequirementsTab ideaId="IDEA-0042" />);
    expect(screen.getByText("requirements.adminOwnerReadOnly")).toBeTruthy();
  });
});