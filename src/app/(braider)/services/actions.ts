"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { validateServiceInput, type ServiceInput } from "./validation";

function readInput(formData: FormData): ServiceInput {
  return {
    title: String(formData.get("title") ?? ""),
    styleType: String(formData.get("styleType") ?? ""),
    durationMinutes: Number(formData.get("durationMinutes") ?? 0),
    price: Number(formData.get("price") ?? 0),
  };
}

export async function createService(formData: FormData) {
  const profile = await requireRole("braider");
  const input = readInput(formData);
  const check = validateServiceInput(input);
  if (!check.ok) throw new Error(check.error);
  await db.insert(services).values({
    braiderId: profile.id, ...input,
    price: input.price.toFixed(2),
    description: String(formData.get("description") ?? ""),
  });
  revalidatePath("/services");
}

export async function updateService(formData: FormData) {
  const profile = await requireRole("braider");
  const id = String(formData.get("id"));
  const input = readInput(formData);
  const check = validateServiceInput(input);
  if (!check.ok) throw new Error(check.error);
  await db.update(services)
    .set({ ...input, price: input.price.toFixed(2), description: String(formData.get("description") ?? "") })
    .where(and(eq(services.id, id), eq(services.braiderId, profile.id)));
  revalidatePath("/services");
}

export async function toggleServiceActive(id: string, isActive: boolean) {
  const profile = await requireRole("braider");
  await db.update(services).set({ isActive })
    .where(and(eq(services.id, id), eq(services.braiderId, profile.id)));
  revalidatePath("/services");
}
