import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { ProfileForm } from "./profile-form";

export default async function DashboardPage() {
  const profile = await requireRole("braider");
  const [bp] = await db.select().from(braiderProfiles).where(eq(braiderProfiles.userId, profile.id));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Your braider profile</h1>
      <p>Status: <strong>{bp.status}</strong>{bp.status === "pending" && " — awaiting admin approval"}</p>
      <ProfileForm initial={{ bio: bp.bio, location: bp.location, yearsExperience: bp.yearsExperience }} />
    </main>
  );
}
