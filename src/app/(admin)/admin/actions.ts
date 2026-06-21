"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles, services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";

export async function approveBraider(userId: string) {
  await requireRole("admin");
  await db.update(braiderProfiles).set({ status: "approved" }).where(eq(braiderProfiles.userId, userId));
  revalidatePath("/admin/braiders");
}

export async function rejectBraider(userId: string) {
  await requireRole("admin");
  await db.update(braiderProfiles).set({ status: "rejected" }).where(eq(braiderProfiles.userId, userId));
  revalidatePath("/admin/braiders");
}

export async function adminDeactivateService(id: string) {
  await requireRole("admin");
  await db.update(services).set({ isActive: false }).where(eq(services.id, id));
  revalidatePath("/admin");
}
