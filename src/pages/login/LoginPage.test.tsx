// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { MemoryRouter } from "react-router";

import { LoginPage } from "./LoginPage";
import "@/i18n/config";

vi.mock("@/features/auth/hooks/useAuth", () => ({ useAuth: () => ({ isAuthenticated: false }) }));
vi.mock("@/features/auth/components/LoginForm", () => ({ LoginForm: () => <form data-testid="login-form" /> }));

afterEach(cleanup);

describe("LoginPage", () => {
  it("sets document title from auth namespace", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(document.title).toBe("Backoffice BRT");
  });
});