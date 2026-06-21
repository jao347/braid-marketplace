import { describe, it, expect } from "vitest";
import { renderBookingEmail } from "@/lib/email/templates";

describe("renderBookingEmail", () => {
  it("created email mentions new request", () => {
    expect(renderBookingEmail("created").subject.toLowerCase()).toContain("request");
  });
  it("approved email mentions approved", () => {
    expect(renderBookingEmail("approved").body.toLowerCase()).toContain("approved");
  });
});
