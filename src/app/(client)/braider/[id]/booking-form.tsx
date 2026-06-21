import { createBooking } from "@/lib/bookings/actions";

export function BookingForm({ braiderId, serviceId }: { braiderId: string; serviceId: string }) {
  return (
    <form action={createBooking} className="mt-2 flex flex-wrap items-center gap-2">
      <input type="hidden" name="braiderId" value={braiderId} />
      <input type="hidden" name="serviceId" value={serviceId} />
      <input name="requestedAt" type="datetime-local" required className="border p-1" />
      <input name="clientNote" placeholder="Note (optional)" className="border p-1" />
      <button className="bg-black px-3 py-1 text-white">Request booking</button>
    </form>
  );
}
