import { describe, it, expect } from "vitest";
import { isAllowedRole } from "@/lib/auth";

describe("isAllowedRole", () => {
  it("admin passes any required role", () => {
    expect(isAllowedRole("admin", "client")).toBe(true);
  });
  it("client cannot access braider routes", () => {
    expect(isAllowedRole("client", "braider")).toBe(false);
  });
  it("exact role match passes", () => {
    expect(isAllowedRole("braider", "braider")).toBe(true);
  });
});
