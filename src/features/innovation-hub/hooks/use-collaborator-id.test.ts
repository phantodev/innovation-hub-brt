import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/config/env", () => ({
  env: { useMockApi: false },
}));

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({
    session: { user: { id: "session-user-id", email: "u@test", name: "U" } },
  }),
}));

vi.mock("@/stores/demo-profile-store", () => ({
  useDemoProfileStore: () => "COLLABORATOR",
}));

import { useCollaboratorId } from "./use-collaborator-id";

describe("useCollaboratorId", () => {
  it("uses_session_user_id", () => {
    const { result } = renderHook(() => useCollaboratorId());
    expect(result.current).toBe("session-user-id");
  });
});