export type BookingStatus = "pending" | "approved" | "declined" | "cancelled" | "completed";

export const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ["approved", "declined", "cancelled"],
  approved: ["cancelled", "completed"],
  declined: [],
  cancelled: [],
  completed: [],
};

export function assertTransition(from: BookingStatus, to: BookingStatus): void {
  if (!ALLOWED_TRANSITIONS[from].includes(to)) {
    throw new Error(`Illegal booking transition: ${from} -> ${to}`);
  }
}
