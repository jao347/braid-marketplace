import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { ProfileForm } from "./profile-form";
import { Container, Card, Badge, PageHeader } from "@/components/ui";

export default async function DashboardPage() {
  const profile = await requireRole("braider");
  const [bp] = await db.select().from(braiderProfiles).where(eq(braiderProfiles.userId, profile.id));
  return (
    <main className="flex-1 py-10">
      <Container className="max-w-2xl space-y-6">
        <PageHeader title="Your braider profile" subtitle="This is what clients see when they browse." />

        <Card className="flex items-center justify-between gap-3 p-5">
          <div>
            <p className="text-sm text-muted">Profile status</p>
            <div className="mt-1"><Badge status={bp.status} /></div>
          </div>
          {bp.status === "pending" && (
            <p className="max-w-xs text-right text-sm text-muted">Awaiting admin approval before you appear in search.</p>
          )}
        </Card>

        <Card className="p-6">
          <ProfileForm
            initial={{ bio: bp.bio, location: bp.location, yearsExperience: bp.yearsExperience }}
            portfolioUrls={bp.portfolioUrls}
          />
        </Card>
      </Container>
    </main>
  );
}
