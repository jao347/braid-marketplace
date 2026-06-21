import { describe, it, expect } from "vitest";
import { summarizeCounts } from "@/app/(admin)/admin/summary";

describe("summarizeCounts", () => {
  it("counts by role and bookings", () => {
    const out = summarizeCounts({
      roles: ["client", "client", "braider", "admin"],
      bookingCount: 5,
    });
    expect(out).toEqual({ clients: 2, braiders: 1, bookings: 5 });
  });
});
