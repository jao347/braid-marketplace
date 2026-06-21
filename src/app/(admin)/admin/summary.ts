export function summarizeCounts(input: { roles: string[]; bookingCount: number }) {
  return {
    clients: input.roles.filter((r) => r === "client").length,
    braiders: input.roles.filter((r) => r === "braider").length,
    bookings: input.bookingCount,
  };
}
