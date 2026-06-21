import "server-only";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { profiles } from "../../drizzle/schema";
import { createServerClient } from "@/lib/supabase/server";

export type Role = "client" | "braider" | "admin";
export type Profile = typeof profiles.$inferSelect;

export function isAllowedRole(actual: Role, required: Role): boolean {
  return actual === "admin" || actual === required;
}

export async function getSessionUser() {
  const supabase = await createServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
}

export async function getProfile(): Promise<Profile | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const rows = await db.select().from(profiles).where(eq(profiles.id, user.id)).limit(1);
  return rows[0] ?? null;
}

export async function requireRole(required: Role): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (!isAllowedRole(profile.role, required)) redirect("/");
  return profile;
}
