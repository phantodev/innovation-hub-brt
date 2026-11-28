import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig, devices } from "@playwright/test";

import { e2eEnv } from "./e2e/helpers/env";

const webRoot = dirname(fileURLToPath(import.meta.url));

/** Load `.env` for Playwright only (gitignored). Shell/CI env vars take precedence. */
function applyEnvFile(name: string) {
  const file = resolve(webRoot, name);
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    if (process.env[key] !== undefined) continue;
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

applyEnvFile(".env");

/** Real stack (Aspire, staging, CI): skip Playwright `webServer` (no VITE_USE_MOCK dev). */
const useExternalStack = process.env.E2E_EXTERNAL_STACK === "1";

export default defineConfig({
  testDir: "./e2e/specs",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],
  use: {
    baseURL: e2eEnv.baseURL,
    locale: "pt-BR",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "setup",
      testDir: "./e2e",
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /(login|logout|password-recovery)\.spec\.ts$/,
    },
    {
      name: "chromium-authenticated",
      use: {
        ...devices["Desktop Chrome"],
        storageState: e2eEnv.adminAuthFile,
      },
      dependencies: ["setup"],
      testMatch: /(session-reload|groups|legal-entities|business-units|operational-cells|agency-users|platform-users-crud|platform-operational-scope|clients|client-users|freelancer-coordinators|suppliers|service-catalog|event-cover-page|event-dashboard|navigation-account-context)\.spec\.ts$/,
    },
    {
      name: "events-identity",
      testDir: "./tests/e2e",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /.*\.spec\.ts$/,
    },
  ],
  ...(useExternalStack
    ? {}
    : {
        webServer: {
          command: "pnpm dev",
          url: e2eEnv.baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          env: {
            VITE_USE_MOCK: "true",
          },
        },
      }),
});
