"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { createServerClient } from "@/lib/supabase/server";
import { validateProfileInput } from "./validation";

export async function updateBraiderProfile(formData: FormData) {
  const profile = await requireRole("braider");
  const input = {
    bio: String(formData.get("bio") ?? ""),
    location: String(formData.get("location") ?? ""),
    yearsExperience: Number(formData.get("yearsExperience") ?? 0),
  };
  const check = validateProfileInput(input);
  if (!check.ok) throw new Error(check.error);
  await db.update(braiderProfiles).set(input).where(eq(braiderProfiles.userId, profile.id));
  revalidatePath("/dashboard");
}

export async function uploadPortfolioImage(formData: FormData) {
  const profile = await requireRole("braider");
  const file = formData.get("file") as File;
  const supabase = await createServerClient();
  const path = `${profile.id}/${Date.now()}-${file.name}`;
  const { error } = await supabase.storage.from("portfolio").upload(path, file);
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("portfolio").getPublicUrl(path);
  const [row] = await db.select().from(braiderProfiles).where(eq(braiderProfiles.userId, profile.id));
  await db.update(braiderProfiles)
    .set({ portfolioUrls: [...row.portfolioUrls, data.publicUrl] })
    .where(eq(braiderProfiles.userId, profile.id));
  revalidatePath("/dashboard");
}
