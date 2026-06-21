import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles, profiles } from "../../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { approveBraider, rejectBraider } from "../actions";

export default async function AdminBraiders() {
  await requireRole("admin");
  const rows = await db.select({ bp: braiderProfiles, name: profiles.fullName })
    .from(braiderProfiles).innerJoin(profiles, eq(profiles.id, braiderProfiles.userId))
    .where(eq(braiderProfiles.status, "pending"));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-3">
      <h1 className="text-2xl font-semibold">Pending braiders</h1>
      {rows.map(({ bp, name }) => (
        <div key={bp.userId} className="flex items-center justify-between border p-3">
          <span>{name} — {bp.location}</span>
          <div className="flex gap-2">
            <form action={async () => { "use server"; await approveBraider(bp.userId); }}><button className="bg-green-700 px-3 py-1 text-white">Approve</button></form>
            <form action={async () => { "use server"; await rejectBraider(bp.userId); }}><button className="border px-3 py-1">Reject</button></form>
          </div>
        </div>
      ))}
    </main>
  );
}
