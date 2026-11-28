import { describe, expect, it } from "vite-plus/test";

import { authQueryKeys } from "./query-keys";

describe("authQueryKeys", () => {
  it("returns one stable session key beneath auth", () => {
    expect(authQueryKeys.session()).toEqual(["auth", "session"]);
  });

  it("keeps login key beneath auth", () => {
    expect(authQueryKeys.login()).toEqual(["auth", "login"]);
  });

  it("preserves hierarchy and reference stability for repeated calls", () => {
    const first = authQueryKeys.session();
    const second = authQueryKeys.session();

    expect(first).toEqual(second);
    expect(first[0]).toBe(authQueryKeys.all[0]);
  });
});