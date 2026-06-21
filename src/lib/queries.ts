import "server-only";
import { and, eq, ilike, sql, type SQL } from "drizzle-orm";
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
  if (p.style) conds.push(sql`exists (select 1 from ${services} s where s.braider_id = ${profiles.id} and s.is_active = true and s.style_type ilike ${`%${p.style}%`})`);
  return db
    .select({
      id: profiles.id,
      fullName: profiles.fullName,
      location: braiderProfiles.location,
      bio: braiderProfiles.bio,
      avatarUrl: braiderProfiles.avatarUrl,
      yearsExperience: braiderProfiles.yearsExperience,
      portfolioUrls: braiderProfiles.portfolioUrls,
      // Card chrome: lowest active price + a representative style.
      fromPrice: sql<string | null>`(select min(price) from ${services} s where s.braider_id = ${profiles.id} and s.is_active = true)`,
      specialty: sql<string | null>`(select style_type from ${services} s where s.braider_id = ${profiles.id} and s.is_active = true order by s.created_at limit 1)`,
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
