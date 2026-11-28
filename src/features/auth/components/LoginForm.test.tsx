// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { MemoryRouter } from "react-router";

import "@/i18n/config";
import { LoginForm } from "./LoginForm";

vi.mock("@/features/auth/hooks/useLogin", () => ({
  useLogin: () => ({ login: vi.fn(), error: null, isLoading: false }),
}));

vi.mock("@/config/env", () => ({
  env: { useMockApi: true, apiBaseUrl: "http://localhost:3001/api/v1" },
}));

afterEach(cleanup);

describe("LoginForm", () => {
  it("shows mock credentials hint when useMockApi is enabled", () => {
    render(
      <MemoryRouter>
        <LoginForm />
      </MemoryRouter>,
    );

    expect(screen.getByText(/mock/i)).toBeTruthy();
  });
});