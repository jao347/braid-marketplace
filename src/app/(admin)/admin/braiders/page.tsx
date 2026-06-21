import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles, profiles } from "../../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { approveBraider, rejectBraider } from "../actions";
import { Avatar } from "@/components/ui";

export default async function AdminBraiders() {
  await requireRole("admin");
  const rows = await db.select({ bp: braiderProfiles, name: profiles.fullName })
    .from(braiderProfiles).innerJoin(profiles, eq(profiles.id, braiderProfiles.userId))
    .where(eq(braiderProfiles.status, "pending"));
  return (
    <main className="mx-auto max-w-[760px] animate-[zfade_.4s_ease_both] px-9 pb-16 pt-[34px]">
      <h1 className="m-0 mb-1.5 flex items-center gap-2.5 font-display text-[28px] text-ink">
        Verification queue
        {rows.length > 0 && <span className="rounded-full bg-primary-soft px-2.5 py-1 font-sans text-[13px] font-medium text-primary">{rows.length}</span>}
      </h1>
      <p className="m-0 mb-7 text-[15px] text-muted">Approve or reject braiders awaiting review.</p>

      <div className="overflow-hidden rounded-[18px] border border-[#ebe0ce] bg-surface">
        {rows.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted">No braiders awaiting review.</div>
        ) : (
          rows.map(({ bp, name }) => (
            <div key={bp.userId} className="border-b border-[#f4ecdd] p-[15px_22px] last:border-0">
              <div className="mb-2.5 flex items-center gap-3">
                <Avatar name={name} size={38} />
                <div className="flex-1">
                  <div className="text-sm font-semibold text-ink">{name}</div>
                  <div className="text-xs text-muted">{bp.location || "No location"}{bp.yearsExperience > 0 ? ` · ${bp.yearsExperience} yrs` : ""}</div>
                </div>
              </div>
              {bp.bio && <p className="m-0 mb-2.5 line-clamp-2 text-[13px] text-[#5f5142]">{bp.bio}</p>}
              <div className="flex gap-2">
                <form action={async () => { "use server"; await approveBraider(bp.userId); }} className="flex-1">
                  <button className="w-full cursor-pointer rounded-[9px] bg-success py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90">Approve</button>
                </form>
                <form action={async () => { "use server"; await rejectBraider(bp.userId); }} className="flex-1">
                  <button className="w-full cursor-pointer rounded-[9px] border border-[#ddccb4] py-2.5 text-[13px] font-semibold text-[#5f5142] transition-colors hover:bg-canvas">Reject</button>
                </form>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
