import { describe, expect, it } from "vite-plus/test";

import type { LoginResult } from "./types";

describe("auth types", () => {
  it("login_result_user_only", () => {
    type Keys = keyof LoginResult;
    type Extra = Exclude<Keys, "user">;
    const onlyUser: [Extra] extends [never] ? true : false = true;
    expect(onlyUser).toBe(true);

    const hasPortal: "portal" extends keyof LoginResult ? true : false = false;
    expect(hasPortal).toBe(false);
    const hasSession: "session" extends keyof LoginResult ? true : false = false;
    expect(hasSession).toBe(false);
  });
});
