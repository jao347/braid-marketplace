import { createBooking } from "@/lib/bookings/actions";

type Svc = { id: string; title: string; price: string; durationMinutes: number };

export function BookingForm({ braiderId, services }: { braiderId: string; services: Svc[] }) {
  const from = services.length ? Math.min(...services.map((s) => Number(s.price))) : null;
  return (
    <form action={createBooking} className="sticky top-[90px] rounded-[20px] border border-line bg-surface p-[22px] shadow-soft">
      <input type="hidden" name="braiderId" value={braiderId} />
      <div className="mb-1 flex items-baseline gap-1.5">
        <span className="text-sm text-muted">from</span>
        <span className="font-display text-[30px] text-ink">{from !== null ? `$${from.toFixed(0)}` : "—"}</span>
      </div>
      <div className="mb-[18px] text-sm font-semibold text-success">Usually replies within a few hours</div>

      <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Service</label>
      <select name="serviceId" required className="mb-3 w-full rounded-[10px] border border-[#ddccb4] bg-surface px-3.5 py-3 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-primary">
        {services.map((s) => (
          <option key={s.id} value={s.id}>{s.title} — ${Number(s.price).toFixed(0)} · {s.durationMinutes}m</option>
        ))}
      </select>

      <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Date &amp; time</label>
      <input name="requestedAt" type="datetime-local" required className="mb-3 w-full rounded-[10px] border border-[#ddccb4] bg-surface px-3.5 py-3 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-primary" />

      <label className="mb-1.5 block text-[13px] font-semibold text-[#5f5142]">Notes <span className="font-normal text-muted">(optional)</span></label>
      <textarea name="clientNote" placeholder="Hair length, color, sensitivities…" className="mb-4 min-h-20 w-full resize-y rounded-[10px] border border-[#ddccb4] bg-surface px-3.5 py-3 text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none focus:ring-2 focus:ring-primary" />

      <button className="w-full cursor-pointer rounded-xl bg-primary py-[15px] text-[16px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50" disabled={services.length === 0}>
        Request booking
      </button>

      <div className="mt-[18px] flex flex-col gap-2.5 border-t border-[#f0e7d8] pt-4 text-[13.5px] text-[#5f5142]">
        <div className="flex gap-2.5"><span>🛡️</span><span>Your request is sent to the braider to approve or decline.</span></div>
        <div className="flex gap-2.5"><span>↩️</span><span>Cancel anytime before it&apos;s confirmed.</span></div>
      </div>
    </form>
  );
}
