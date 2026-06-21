"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings } from "../../../drizzle/schema";
import { requireRole, getProfile } from "@/lib/auth";
import { assertTransition, type BookingStatus } from "./state-machine";
import { sendBookingEmail } from "@/lib/email/templates";

export async function createBooking(formData: FormData) {
  const profile = await requireRole("client");
  await db.insert(bookings).values({
    clientId: profile.id,
    braiderId: String(formData.get("braiderId")),
    serviceId: String(formData.get("serviceId")),
    requestedAt: new Date(String(formData.get("requestedAt"))),
    clientNote: String(formData.get("clientNote") ?? "") || null,
  });
  await sendBookingEmail("created", String(formData.get("braiderId")));
  revalidatePath("/bookings");
}

async function transition(id: string, to: BookingStatus, allowedRoles: ("client" | "braider")[]) {
  const profile = await getProfile();
  if (!profile) throw new Error("unauthenticated");
  const [b] = await db.select().from(bookings).where(eq(bookings.id, id));
  if (!b) throw new Error("not found");

  const isParty =
    (profile.role === "client" && b.clientId === profile.id) ||
    (profile.role === "braider" && b.braiderId === profile.id) ||
    profile.role === "admin";
  if (!isParty || !(allowedRoles as string[]).concat("admin").includes(profile.role)) {
    throw new Error("forbidden");
  }

  assertTransition(b.status as BookingStatus, to);
  await db.update(bookings).set({ status: to }).where(eq(bookings.id, id));
  await sendBookingEmail(to, to === "approved" || to === "declined" ? b.clientId : b.braiderId);
  revalidatePath("/bookings");
  revalidatePath("/requests");
}

export const approveBooking = (id: string) => transition(id, "approved", ["braider"]);
export const declineBooking = (id: string) => transition(id, "declined", ["braider"]);
export const completeBooking = (id: string) => transition(id, "completed", ["braider"]);
export const cancelBooking = (id: string) => transition(id, "cancelled", ["client", "braider"]);
