import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { Requirement } from "@/features/innovation-hub/domain/types";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

const updateMock = vi.fn();

vi.mock("@/services/requirementService", () => ({
  requirementService: {
    update: (...args: unknown[]) => updateMock(...args),
  },
  useInvalidateRequirements: () => () => undefined,
}));

vi.mock("@/services/ideaModuleService", () => ({
  ideaModuleService: {
    useModulesState: () => ({ modules: [], isLoading: false }),
  },
}));

vi.mock("@/lib/crud-toast", () => ({
  runCrudMutation: async (_t: unknown, opts: { run: () => Promise<void> }) => {
    await opts.run();
    return { ok: true as const };
  },
}));

import { RequirementEditDrawer } from "./RequirementEditDrawer";

const req: Requirement = {
  id: "req-1",
  ideaId: "idea-1",
  code: "RF-001",
  title: "Título",
  summary: "Resumo",
  module: "mod-1",
  category: "FUNCTIONAL",
  status: "IDENTIFIED",
  currentVersionId: "ver-1",
  updatedAt: new Date().toISOString(),
};

describe("RequirementEditDrawer", () => {
  it("patches_metadata", async () => {
    updateMock.mockResolvedValue(undefined);
    render(
      <RequirementEditDrawer requirement={req} open onOpenChange={() => undefined} />,
    );
    const save = screen.getByRole("button", { name: "form.save" });
    fireEvent.click(save);
    await waitFor(() => {
      expect(updateMock).toHaveBeenCalledWith("idea-1", "req-1", {
        title: "Título",
        summary: "Resumo",
        module: "mod-1",
        category: "FUNCTIONAL",
        status: "IDENTIFIED",
      });
    });
  });
});