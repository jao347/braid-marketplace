import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { profiles } from "../../../drizzle/schema";
import { resend } from "./resend";

export type BookingEmailEvent = "created" | "approved" | "declined" | "cancelled" | "completed";

export function renderBookingEmail(event: BookingEmailEvent): { subject: string; body: string } {
  const map: Record<BookingEmailEvent, { subject: string; body: string }> = {
    created: { subject: "New booking request", body: "You have a new booking request. Open your dashboard to respond." },
    approved: { subject: "Your booking was approved", body: "Good news — your booking request was approved." },
    declined: { subject: "Your booking was declined", body: "Your booking request was declined." },
    cancelled: { subject: "A booking was cancelled", body: "A booking has been cancelled." },
    completed: { subject: "Booking completed", body: "Your booking is marked completed. Thanks!" },
  };
  return map[event];
}

export async function sendBookingEmail(event: BookingEmailEvent, recipientUserId: string): Promise<void> {
  const [p] = await db.select().from(profiles).where(eq(profiles.id, recipientUserId));
  if (!p) return;
  const { subject, body } = renderBookingEmail(event);
  if (!resend) { console.log(`[email:dev] to=${p.email} subject="${subject}"`); return; }
  await resend.emails.send({
    from: process.env.RESEND_FROM!, to: p.email, subject, text: body,
  });
}
