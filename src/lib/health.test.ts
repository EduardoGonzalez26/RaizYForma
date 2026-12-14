import { describe, expect, it } from "vitest";
import { getHealthPayload } from "./health";

describe("getHealthPayload", () => {
  it("returns the service status and an ISO timestamp", () => {
    const payload = getHealthPayload(new Date("2026-12-11T12:00:00.000Z"));

    expect(payload).toEqual({
      status: "ok",
      service: "raiz-y-forma",
      timestamp: "2026-12-11T12:00:00.000Z",
    });
  });
});
