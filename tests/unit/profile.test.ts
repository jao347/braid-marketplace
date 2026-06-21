import { describe, it, expect } from "vitest";
import { validateProfileInput } from "@/app/(braider)/dashboard/validation";

describe("validateProfileInput", () => {
  it("rejects negative experience", () => {
    expect(validateProfileInput({ bio: "x", location: "NYC", yearsExperience: -1 }).ok).toBe(false);
  });
  it("accepts valid input", () => {
    expect(validateProfileInput({ bio: "x", location: "NYC", yearsExperience: 3 }).ok).toBe(true);
  });
});
