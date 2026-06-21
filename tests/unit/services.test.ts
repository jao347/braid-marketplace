import { describe, it, expect } from "vitest";
import { validateServiceInput } from "@/app/(braider)/services/validation";

describe("validateServiceInput", () => {
  it("rejects zero duration", () => {
    expect(validateServiceInput({ title: "Box braids", styleType: "box", durationMinutes: 0, price: 100 }).ok).toBe(false);
  });
  it("rejects empty title", () => {
    expect(validateServiceInput({ title: "", styleType: "box", durationMinutes: 60, price: 100 }).ok).toBe(false);
  });
  it("accepts valid", () => {
    expect(validateServiceInput({ title: "Box braids", styleType: "box", durationMinutes: 120, price: 150 }).ok).toBe(true);
  });
});
