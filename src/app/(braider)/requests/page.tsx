import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, services, profiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { approveBooking, declineBooking, completeBooking } from "@/lib/bookings/actions";
import { Container, Card, Badge, Button, PageHeader } from "@/components/ui";

export default async function RequestsPage() {
  const profile = await requireRole("braider");
  const rows = await db.select({ b: bookings, title: services.title, client: profiles.fullName })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .innerJoin(profiles, eq(profiles.id, bookings.clientId))
    .where(eq(bookings.braiderId, profile.id));
  return (
    <main className="flex-1 py-10">
      <Container className="max-w-2xl space-y-6">
        <PageHeader title="Booking requests" subtitle="Approve, decline, or mark bookings complete." />
        {rows.length === 0 ? (
          <Card className="p-12 text-center text-sm text-muted">No requests yet.</Card>
        ) : (
          <ul className="space-y-3">
            {rows.map(({ b, title, client }) => (
              <Card key={b.id} className="space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{client}</p>
                    <p className="text-sm text-muted">{title} · {new Date(b.requestedAt).toLocaleString()}</p>
                  </div>
                  <Badge status={b.status} />
                </div>
                {b.clientNote && (
                  <p className="rounded-[var(--radius)] bg-canvas px-3 py-2 text-sm italic text-muted">“{b.clientNote}”</p>
                )}
                {(b.status === "pending" || b.status === "approved") && (
                  <div className="flex gap-2">
                    {b.status === "pending" && (
                      <>
                        <form action={async () => { "use server"; await approveBooking(b.id); }}>
                          <Button>Approve</Button>
                        </form>
                        <form action={async () => { "use server"; await declineBooking(b.id); }}>
                          <Button variant="danger">Decline</Button>
                        </form>
                      </>
                    )}
                    {b.status === "approved" && (
                      <form action={async () => { "use server"; await completeBooking(b.id); }}>
                        <Button variant="secondary">Mark completed</Button>
                      </form>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}
