import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";

describe("public auth routes", () => {
  it("public_auth_routes_en", () => {
    const router = readFileSync("src/app/router.tsx", "utf8");
    expect(router).toContain('path: "/login"');
    expect(router).not.toContain('path: "/forgot-password"');
    expect(router).not.toContain('path: "/reset-password"');
    expect(router).not.toContain('path: "/accept-invite"');
  });
});