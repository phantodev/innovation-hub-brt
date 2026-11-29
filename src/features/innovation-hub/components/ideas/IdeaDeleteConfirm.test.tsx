import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/config/env", () => ({
  env: { useMockApi: false },
}));

const removeMock = vi.fn().mockResolvedValue(undefined);
const invalidateMock = vi.fn();

vi.mock("@/services/ideaService", () => ({
  ideaService: { remove: (...args: unknown[]) => removeMock(...args) },
  useInvalidateIdeas: () => invalidateMock,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

import { IdeaDeleteAction } from "./IdeaDeleteAction";

const baseIdea = {
  id: "idea-1",
  title: "Ideia teste",
  problem: "p",
  impact: "i",
  status: "DRAFT" as const,
  departmentId: "d1",
  departmentName: "TI",
  submitterUserId: "u1",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-02",
};

describe("IdeaDeleteAction", () => {
  it("confirms_before_delete", async () => {
    render(<IdeaDeleteAction idea={baseIdea} />);

    fireEvent.click(screen.getByRole("button", { name: "table.deleteIdea" }));

    expect(screen.getByText("table.deleteDialogTitle")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "alertDialog.deleteAction" }));

    await waitFor(() => {
      expect(removeMock).toHaveBeenCalledWith("idea-1");
      expect(invalidateMock).toHaveBeenCalled();
    });
  });

  it("hides_delete_for_locked_status", () => {
    render(<IdeaDeleteAction idea={{ ...baseIdea, status: "PUBLISHED" }} />);
    expect(screen.queryByRole("button", { name: /Excluir/i })).toBeNull();
  });
});