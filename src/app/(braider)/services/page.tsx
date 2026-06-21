import { eq } from "drizzle-orm";
import { Clock } from "lucide-react";
import { db } from "@/db/client";
import { services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { ServiceForm } from "./service-form";
import { toggleServiceActive } from "./actions";
import { Container, Card, Button, PageHeader } from "@/components/ui";

export default async function ServicesPage() {
  const profile = await requireRole("braider");
  const rows = await db.select().from(services).where(eq(services.braiderId, profile.id));
  return (
    <main className="flex-1 py-10">
      <Container className="max-w-2xl space-y-8">
        <PageHeader title="Your services" subtitle="Listings clients can request to book." />

        <Card className="p-6">
          <h2 className="text-lg font-semibold">Add a service</h2>
          <div className="mt-4"><ServiceForm /></div>
        </Card>

        {rows.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted">No services yet — add your first one above.</Card>
        ) : (
          <ul className="space-y-3">
            {rows.map((s) => (
              <Card key={s.id} className={`flex flex-wrap items-center justify-between gap-3 p-5 ${s.isActive ? "" : "opacity-60"}`}>
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="flex items-center gap-2 text-sm text-muted">
                    <span className="font-mono font-medium text-primary tabular-nums">${Number(s.price).toFixed(2)}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden /> {s.durationMinutes}m</span>
                    {!s.isActive && <span className="rounded bg-canvas px-1.5 py-0.5 text-xs">inactive</span>}
                  </p>
                </div>
                <form action={async () => { "use server"; await toggleServiceActive(s.id, !s.isActive); }}>
                  <Button variant="secondary">{s.isActive ? "Deactivate" : "Activate"}</Button>
                </form>
              </Card>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}
