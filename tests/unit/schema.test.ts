import { describe, it, expect } from "vitest";
import { bookingStatusEnum, roleEnum } from "../../drizzle/schema";

describe("schema enums", () => {
  it("has booking statuses", () => {
    expect(bookingStatusEnum.enumValues).toEqual([
      "pending", "approved", "declined", "cancelled", "completed",
    ]);
  });
  it("has roles", () => {
    expect(roleEnum.enumValues).toEqual(["client", "braider", "admin"]);
  });
});
