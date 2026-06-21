"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/db/client";
import { profiles, braiderProfiles } from "../../../drizzle/schema";

const signUpSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["client", "braider"]),
});

export async function signUp(formData: FormData) {
  const parsed = signUpSchema.parse(Object.fromEntries(formData));
  const supabase = await createServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.email, password: parsed.password,
  });
  if (error || !data.user) throw new Error(error?.message ?? "signup failed");

  await db.insert(profiles).values({
    id: data.user.id, role: parsed.role,
    fullName: parsed.fullName, email: parsed.email,
  });
  if (parsed.role === "braider") {
    await db.insert(braiderProfiles).values({ userId: data.user.id });
  }
  redirect(parsed.role === "braider" ? "/dashboard" : "/browse");
}

export async function signIn(formData: FormData) {
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });
  if (error) throw new Error(error.message);
  redirect("/");
}

export async function signOut() {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
