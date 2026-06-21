import { createBooking } from "@/lib/bookings/actions";
import { Input, Button } from "@/components/ui";

export function BookingForm({ braiderId, serviceId }: { braiderId: string; serviceId: string }) {
  return (
    <form action={createBooking} className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input type="hidden" name="braiderId" value={braiderId} />
      <input type="hidden" name="serviceId" value={serviceId} />
      <Input name="requestedAt" type="datetime-local" required className="sm:w-auto" aria-label="Requested date and time" />
      <Input name="clientNote" placeholder="Note (optional)" className="sm:flex-1" aria-label="Note to braider" />
      <Button type="submit" className="sm:w-auto">Request booking</Button>
    </form>
  );
}
