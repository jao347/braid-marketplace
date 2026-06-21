import { describe, it, expect } from "vitest";
import { routeRoleFor } from "@/middleware";

describe("routeRoleFor", () => {
  it("maps /admin to admin", () => expect(routeRoleFor("/admin/users")).toBe("admin"));
  it("maps /dashboard to braider", () => expect(routeRoleFor("/dashboard")).toBe("braider"));
  it("maps /bookings to client", () => expect(routeRoleFor("/bookings")).toBe("client"));
  it("returns null for public /browse", () => expect(routeRoleFor("/browse")).toBeNull());
});
