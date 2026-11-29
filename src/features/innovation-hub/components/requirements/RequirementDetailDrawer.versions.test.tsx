import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { Requirement, RequirementVersion } from "@/features/innovation-hub/domain/types";

import { RequirementContentSection } from "./RequirementDetailSections";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

const updateContentMock = vi.fn();
const listVersionsMock = vi.fn();

vi.mock("@/services/requirementService", () => ({
  requirementService: {
    updateContent: (...args: unknown[]) => updateContentMock(...args),
    listVersions: (...args: unknown[]) => listVersionsMock(...args),
  },
  useInvalidateRequirements: () => () => undefined,
}));

vi.mock("@/lib/crud-toast", () => ({
  runCrudMutation: async (_t: unknown, opts: { run: () => Promise<void> }) => {
    await opts.run();
    return { ok: true as const };
  },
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

const version: RequirementVersion = {
  id: "ver-1",
  requirementId: "req-1",
  version: 1,
  content: "DESCRIÇÃO\n\nAntigo",
  status: "IDENTIFIED",
  createdAt: new Date().toISOString(),
};

describe("Requirement detail content", () => {
  it("content_versioning_ui", async () => {
    listVersionsMock.mockResolvedValue([version]);
    updateContentMock.mockResolvedValue(undefined);
    render(<RequirementContentSection detail={detail} version={version} canEdit />);
    const save = screen.getByRole("button", { name: "requirements.drawer.saveContent" });
    fireEvent.click(save);
    await waitFor(() => {
      expect(updateContentMock).toHaveBeenCalledWith("idea-1", "req-1", expect.any(String));
    });
  });
});