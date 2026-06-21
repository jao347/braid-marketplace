import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { cancelBooking } from "@/lib/bookings/actions";
import { Container, Card, Badge, Button, PageHeader } from "@/components/ui";

export default async function ClientBookings() {
  const profile = await requireRole("client");
  const rows = await db.select({ b: bookings, title: services.title })
    .from(bookings).innerJoin(services, eq(services.id, bookings.serviceId))
    .where(eq(bookings.clientId, profile.id));
  return (
    <main className="flex-1 py-10">
      <Container className="space-y-6">
        <PageHeader title="My bookings" subtitle="Track your booking requests and their status." />
        {rows.length === 0 ? (
          <Card className="p-12 text-center text-sm text-muted">You haven&apos;t requested any bookings yet.</Card>
        ) : (
          <ul className="space-y-3">
            {rows.map(({ b, title }) => (
              <Card key={b.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-muted">{new Date(b.requestedAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={b.status} />
                  {(b.status === "pending" || b.status === "approved") && (
                    <form action={async () => { "use server"; await cancelBooking(b.id); }}>
                      <Button variant="danger">Cancel</Button>
                    </form>
                  )}
                </div>
              </Card>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}
