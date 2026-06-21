import "server-only";
import { and, eq, ilike, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles, profiles, services } from "../../drizzle/schema";

type BrowseParams = { location?: string; style?: string };

// Human-readable descriptor used for unit testing filter invariants.
export function describeBrowseFilter(p: BrowseParams): string {
  const parts = ["status=approved"];
  if (p.location) parts.push(`location~${p.location}`);
  if (p.style) parts.push(`style~${p.style}`);
  return parts.join("&");
}

export async function getApprovedBraiders(p: BrowseParams) {
  const conds: SQL[] = [eq(braiderProfiles.status, "approved")];
  if (p.location) conds.push(ilike(braiderProfiles.location, `%${p.location}%`));
  return db
    .select({
      id: profiles.id, fullName: profiles.fullName,
      location: braiderProfiles.location, bio: braiderProfiles.bio,
      avatarUrl: braiderProfiles.avatarUrl,
    })
    .from(braiderProfiles)
    .innerJoin(profiles, eq(profiles.id, braiderProfiles.userId))
    .where(and(...conds));
}

export async function getBraiderDetail(id: string) {
  const [braider] = await db
    .select()
    .from(braiderProfiles)
    .innerJoin(profiles, eq(profiles.id, braiderProfiles.userId))
    .where(and(eq(braiderProfiles.userId, id), eq(braiderProfiles.status, "approved")));
  if (!braider) return null;
  const svc = await db.select().from(services)
    .where(and(eq(services.braiderId, id), eq(services.isActive, true)));
  return { braider, services: svc };
}
