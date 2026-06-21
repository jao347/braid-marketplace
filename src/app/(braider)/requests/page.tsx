import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, services, profiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { approveBooking, declineBooking, completeBooking } from "@/lib/bookings/actions";

export default async function RequestsPage() {
  const profile = await requireRole("braider");
  const rows = await db.select({ b: bookings, title: services.title, client: profiles.fullName })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .innerJoin(profiles, eq(profiles.id, bookings.clientId))
    .where(eq(bookings.braiderId, profile.id));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-3">
      <h1 className="text-2xl font-semibold">Booking requests</h1>
      {rows.map(({ b, title, client }) => (
        <div key={b.id} className="border p-3 space-y-2">
          <div>{client} · {title} · {new Date(b.requestedAt).toLocaleString()} · <strong>{b.status}</strong></div>
          {b.clientNote && <div className="text-sm text-gray-600">&ldquo;{b.clientNote}&rdquo;</div>}
          <div className="flex gap-2">
            {b.status === "pending" && (
              <>
                <form action={async () => { "use server"; await approveBooking(b.id); }}><button className="bg-green-700 px-3 py-1 text-white">Approve</button></form>
                <form action={async () => { "use server"; await declineBooking(b.id); }}><button className="border px-3 py-1">Decline</button></form>
              </>
            )}
            {b.status === "approved" && (
              <form action={async () => { "use server"; await completeBooking(b.id); }}><button className="border px-3 py-1">Mark completed</button></form>
            )}
          </div>
        </div>
      ))}
    </main>
  );
}
