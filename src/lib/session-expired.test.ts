import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

const toastDanger = vi.hoisted(() => vi.fn());

vi.mock("@heroui/react", () => ({
  toast: { danger: toastDanger },
}));

import {
  notifySessionExpired,
  resetSessionExpiredStateForTests,
  setSessionExpiredHandler,
  shouldNotifySessionExpired,
} from "./session-expired";

describe("shouldNotifySessionExpired", () => {
  it("skips session hydration and login attempts", () => {
    expect(shouldNotifySessionExpired("/auth/session")).toBe(false);
    expect(shouldNotifySessionExpired("/auth/login")).toBe(false);
  });

  it("notifies for domain API 401s", () => {
    expect(shouldNotifySessionExpired("/events?page=1")).toBe(true);
    expect(shouldNotifySessionExpired("/supplier-groups")).toBe(true);
  });
});

describe("notifySessionExpired", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00.000Z"));
    toastDanger.mockReset();
    resetSessionExpiredStateForTests();
  });

  afterEach(() => {
    vi.useRealTimers();
    resetSessionExpiredStateForTests();
  });

  it("debounces toast but always runs the handler", () => {
    const handler = vi.fn();
    setSessionExpiredHandler(handler);

    notifySessionExpired();
    notifySessionExpired();

    expect(toastDanger).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("shows another toast after debounce window", () => {
    setSessionExpiredHandler(vi.fn());

    notifySessionExpired();
    vi.advanceTimersByTime(3_001);
    notifySessionExpired();

    expect(toastDanger).toHaveBeenCalledTimes(2);
  });
});
