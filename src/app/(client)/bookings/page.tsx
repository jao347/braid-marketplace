import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { cancelBooking } from "@/lib/bookings/actions";

export default async function ClientBookings() {
  const profile = await requireRole("client");
  const rows = await db.select({ b: bookings, title: services.title })
    .from(bookings).innerJoin(services, eq(services.id, bookings.serviceId))
    .where(eq(bookings.clientId, profile.id));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-3">
      <h1 className="text-2xl font-semibold">My bookings</h1>
      {rows.map(({ b, title }) => (
        <div key={b.id} className="flex items-center justify-between border p-3">
          <span>{title} — {new Date(b.requestedAt).toLocaleString()} — <strong>{b.status}</strong></span>
          {(b.status === "pending" || b.status === "approved") && (
            <form action={async () => { "use server"; await cancelBooking(b.id); }}>
              <button className="border px-3 py-1">Cancel</button>
            </form>
          )}
        </div>
      ))}
    </main>
  );
}
