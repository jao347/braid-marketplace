import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { profiles, bookings } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { summarizeCounts } from "./summary";

export default async function AdminHome() {
  await requireRole("admin");
  const roleRows = await db.select({ role: profiles.role }).from(profiles);
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(bookings);
  const counts = summarizeCounts({ roles: roleRows.map((r) => r.role), bookingCount: Number(count) });
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-3">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <ul className="grid grid-cols-3 gap-3">
        <li className="border p-4">Clients: {counts.clients}</li>
        <li className="border p-4">Braiders: {counts.braiders}</li>
        <li className="border p-4">Bookings: {counts.bookings}</li>
      </ul>
      <a href="/admin/braiders" className="underline">Review braider profiles →</a>
    </main>
  );
}
