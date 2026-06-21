import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("rls policies", () => {
  const sqlText = readFileSync("drizzle/migrations/9999_rls.sql", "utf8");
  for (const t of ["profiles", "braider_profiles", "services", "bookings"]) {
    it(`enables RLS on ${t}`, () => {
      expect(sqlText).toContain(`alter table ${t} enable row level security`);
    });
  }
});
