import { describe, expect, it } from "vitest";

import { successMessageKey } from "@/lib/crud-toast";

describe("requirement crud toasts", () => {
  it("requirements_toast_keys", () => {
    expect(successMessageKey("requirements", "created")).toBe("requirements.toast.created");
    expect(successMessageKey("businessRules", "deleted")).toBe("businessRules.toast.deleted");
  });
});