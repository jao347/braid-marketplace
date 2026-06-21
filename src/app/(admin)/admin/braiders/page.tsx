import { eq } from "drizzle-orm";
import { MapPin } from "lucide-react";
import { db } from "@/db/client";
import { braiderProfiles, profiles } from "../../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { approveBraider, rejectBraider } from "../actions";
import { Container, Card, Button, PageHeader } from "@/components/ui";

export default async function AdminBraiders() {
  await requireRole("admin");
  const rows = await db.select({ bp: braiderProfiles, name: profiles.fullName })
    .from(braiderProfiles).innerJoin(profiles, eq(profiles.id, braiderProfiles.userId))
    .where(eq(braiderProfiles.status, "pending"));
  return (
    <main className="flex-1 py-10">
      <Container className="max-w-2xl space-y-6">
        <PageHeader title="Pending braiders" subtitle="Approve or reject braiders awaiting review." />
        {rows.length === 0 ? (
          <Card className="p-12 text-center text-sm text-muted">No braiders awaiting review.</Card>
        ) : (
          <ul className="space-y-3">
            {rows.map(({ bp, name }) => (
              <Card key={bp.userId} className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="font-medium">{name}</p>
                  {bp.location && (
                    <p className="flex items-center gap-1 text-sm text-muted"><MapPin className="size-3.5" aria-hidden /> {bp.location}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <form action={async () => { "use server"; await approveBraider(bp.userId); }}>
                    <Button>Approve</Button>
                  </form>
                  <form action={async () => { "use server"; await rejectBraider(bp.userId); }}>
                    <Button variant="danger">Reject</Button>
                  </form>
                </div>
              </Card>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}
