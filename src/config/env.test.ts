import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vite-plus/test";

describe("feature API mode configuration", () => {
  it("keeps Agency Users on the API without a mock mode flag", () => {
    const source = readFileSync(path.join(process.cwd(), "src/config/env.ts"), "utf8");

    expect(source).not.toContain("VITE_AGENCY_USERS_API_MODE");
    expect(source).not.toContain("agencyUsersApiMode");
  });

  it("keeps Business Units and Operational Cells API-only", () => {
    const source = readFileSync(path.join(process.cwd(), "src/config/env.ts"), "utf8");

    expect(source).not.toContain("VITE_BUSINESS_UNITS_API_MODE");
    expect(source).not.toContain("VITE_OPERATIONAL_CELLS_API_MODE");
    expect(source).not.toContain("businessUnitsApiMode");
    expect(source).not.toContain("operationalCellsApiMode");
  });

});
