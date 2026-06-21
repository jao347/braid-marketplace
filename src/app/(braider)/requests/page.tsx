import { eq, desc } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, services, profiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { approveBooking, declineBooking, completeBooking } from "@/lib/bookings/actions";
import { Avatar } from "@/components/ui";

export default async function RequestsPage() {
  const profile = await requireRole("braider");
  const rows = await db
    .select({ b: bookings, title: services.title, price: services.price, client: profiles.fullName })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .innerJoin(profiles, eq(profiles.id, bookings.clientId))
    .where(eq(bookings.braiderId, profile.id))
    .orderBy(desc(bookings.requestedAt));

  const pending = rows.filter((r) => r.b.status === "pending");
  const approved = rows.filter((r) => r.b.status === "approved");
  const completed = rows.filter((r) => r.b.status === "completed");

  const stats = [
    { label: "Pending requests", value: pending.length, sub: pending.length ? "needs response" : "all clear" },
    { label: "Upcoming", value: approved.length, sub: "confirmed" },
    { label: "Completed", value: completed.length, sub: "all time" },
    { label: "Total requests", value: rows.length, sub: "all time" },
  ];

  return (
    <main className="mx-auto max-w-[1080px] animate-[zfade_.4s_ease_both] px-9 pb-16 pt-[34px]">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3.5">
        <div className="flex items-center gap-3.5">
          <Avatar name={profile.fullName} size={54} />
          <div>
            <h1 className="m-0 font-display text-[28px] text-ink">{profile.fullName.split(" ")[0]}&apos;s studio</h1>
            <div className="text-sm text-muted">Braider account · Verified</div>
          </div>
        </div>
        <a href="/services" className="cursor-pointer rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-canvas transition-opacity hover:opacity-90">Edit services</a>
      </div>

      {/* stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[16px] border border-[#ebe0ce] bg-surface p-[18px]">
            <div className="mb-2 text-[13px] text-muted">{s.label}</div>
            <div className="font-display text-[28px] text-ink">{s.value}</div>
            <div className="mt-1 text-xs font-semibold text-success">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-[30px] lg:grid-cols-[1.2fr_1fr]">
        {/* pending requests */}
        <div>
          <h2 className="m-0 mb-3.5 flex items-center gap-2.5 font-display text-[20px] text-ink">
            Pending requests
            {pending.length > 0 && <span className="rounded-full bg-primary-soft px-2.5 py-1 font-sans text-[13px] font-medium text-primary">{pending.length} new</span>}
          </h2>
          {pending.length === 0 ? (
            <div className="rounded-[16px] border border-line bg-surface p-8 text-center text-sm text-muted">No pending requests.</div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {pending.map(({ b, title, price, client }) => (
                <div key={b.id} className="rounded-[16px] border border-line bg-surface p-[18px]">
                  <div className="mb-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar name={client} size={40} />
                      <div>
                        <div className="text-[15px] font-semibold text-ink">{client}</div>
                        <div className="text-[13px] capitalize text-muted">{title}</div>
                      </div>
                    </div>
                    <span className="font-mono text-[16px] font-medium text-ink">${Number(price).toFixed(0)}</span>
                  </div>
                  {b.clientNote && <div className="mb-3.5 rounded-[10px] bg-canvas px-3 py-2 text-[13px] italic text-[#5f5142]">“{b.clientNote}”</div>}
                  <div className="mb-3.5 text-[13px] text-muted">📅 {new Date(b.requestedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</div>
                  <div className="flex gap-2.5">
                    <form action={async () => { "use server"; await approveBooking(b.id); }} className="flex-1">
                      <button className="w-full cursor-pointer rounded-[10px] bg-success py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90">Accept</button>
                    </form>
                    <form action={async () => { "use server"; await declineBooking(b.id); }} className="flex-1">
                      <button className="w-full cursor-pointer rounded-[10px] border border-[#ddccb4] py-2.5 text-sm font-semibold text-[#5f5142] transition-colors hover:bg-canvas">Decline</button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* schedule */}
        <div>
          <h2 className="m-0 mb-3.5 font-display text-[20px] text-ink">Upcoming schedule</h2>
          <div className="rounded-[16px] border border-[#ebe0ce] bg-surface p-2">
            {approved.length === 0 ? (
              <div className="p-3.5 text-center text-[13px] text-[#a8987f]">— nothing booked yet —</div>
            ) : (
              approved.map(({ b, title, client }) => (
                <div key={b.id} className="flex items-center justify-between gap-3.5 border-b border-[#f2e9da] p-3.5 last:border-0">
                  <div className="flex gap-3.5">
                    <div className="w-16 shrink-0 text-sm font-semibold text-primary">{new Date(b.requestedAt).toLocaleDateString([], { month: "short", day: "numeric" })}</div>
                    <div>
                      <div className="text-sm font-semibold text-ink">{client}</div>
                      <div className="text-[13px] capitalize text-muted">{title}</div>
                    </div>
                  </div>
                  <form action={async () => { "use server"; await completeBooking(b.id); }}>
                    <button className="cursor-pointer rounded-full bg-primary-soft px-3 py-1.5 text-[13px] font-semibold text-[#9a3f28] transition-colors hover:bg-accent-soft">Mark done</button>
                  </form>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
