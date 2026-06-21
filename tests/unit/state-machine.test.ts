import { describe, it, expect } from "vitest";
import { assertTransition } from "@/lib/bookings/state-machine";

describe("booking transitions", () => {
  it("pending -> approved allowed", () => {
    expect(() => assertTransition("pending", "approved")).not.toThrow();
  });
  it("pending -> completed illegal", () => {
    expect(() => assertTransition("pending", "completed")).toThrow();
  });
  it("approved -> completed allowed", () => {
    expect(() => assertTransition("approved", "completed")).not.toThrow();
  });
  it("declined -> approved illegal", () => {
    expect(() => assertTransition("declined", "approved")).toThrow();
  });
});
