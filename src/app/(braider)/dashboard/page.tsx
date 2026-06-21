import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { ProfileForm } from "./profile-form";
import { Avatar, Badge } from "@/components/ui";

export default async function DashboardPage() {
  const profile = await requireRole("braider");
  const [bp] = await db.select().from(braiderProfiles).where(eq(braiderProfiles.userId, profile.id));
  return (
    <main className="mx-auto max-w-[760px] animate-[zfade_.4s_ease_both] px-9 pb-16 pt-[34px]">
      <div className="mb-6 flex items-center gap-3.5">
        <Avatar name={profile.fullName} size={54} />
        <div>
          <h1 className="m-0 font-display text-[28px] text-ink">{profile.fullName.split(" ")[0]}&apos;s studio</h1>
          <div className="flex items-center gap-2 text-sm text-muted">Your public profile · <Badge status={bp.status} /></div>
        </div>
      </div>

      {bp.status === "pending" && (
        <div className="mb-6 rounded-[14px] bg-[#f4ead9] p-4 text-sm text-[#5f5142]">
          <strong className="text-ink">Awaiting verification.</strong> An admin will review your profile before it appears in search. Add a bio and portfolio photos to speed it up.
        </div>
      )}

      <div className="rounded-[18px] border border-line bg-surface p-6 shadow-soft">
        <ProfileForm
          initial={{ bio: bp.bio, location: bp.location, yearsExperience: bp.yearsExperience }}
          portfolioUrls={bp.portfolioUrls}
        />
      </div>
    </main>
  );
}
