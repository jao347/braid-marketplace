"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/db/client";
import { profiles, braiderProfiles } from "../../../drizzle/schema";

export type AuthState = { error: string } | undefined;

const signUpSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["client", "braider"]),
});

// Map raw Supabase/GoTrue messages to friendly, non-leaky copy.
function friendlyAuthError(raw: string): string {
  const m = raw.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed")) return "Please confirm your email before signing in.";
  if (m.includes("already registered") || m.includes("already been registered")) return "An account with this email already exists.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("password")) return "Password must be at least 8 characters.";
  return "Something went wrong. Please try again.";
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: friendlyAuthError(error.message) };
  redirect("/");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.path[0] === "password" ? "Password must be at least 8 characters." : "Please check your details and try again." };
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase.auth.signUp({ email: parsed.data.email, password: parsed.data.password });
  if (error || !data.user) return { error: friendlyAuthError(error?.message ?? "") };

  try {
    await db.insert(profiles).values({
      id: data.user.id, role: parsed.data.role,
      fullName: parsed.data.fullName, email: parsed.data.email,
    });
    if (parsed.data.role === "braider") {
      await db.insert(braiderProfiles).values({ userId: data.user.id });
    }
  } catch {
    return { error: "Account created but profile setup failed. Please contact support." };
  }
  redirect(parsed.data.role === "braider" ? "/dashboard" : "/browse");
}

export async function signOut() {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
