import { describe, it, expect } from "vitest";
import { describeBrowseFilter } from "@/lib/queries";

describe("browse filter", () => {
  it("always restricts to approved braiders", () => {
    const desc = describeBrowseFilter({});
    expect(desc.includes("status=approved")).toBe(true);
  });
  it("adds location filter when provided", () => {
    const desc = describeBrowseFilter({ location: "NYC" });
    expect(desc).toContain("location~NYC");
    expect(desc).toContain("status=approved");
  });
});
