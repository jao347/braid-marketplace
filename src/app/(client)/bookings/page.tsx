import { eq, desc } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db/client";
import { bookings, services, profiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { cancelBooking } from "@/lib/bookings/actions";
import { Avatar, Badge, Weave } from "@/components/ui";

export default async function ClientBookings() {
  const profile = await requireRole("client");
  const braider = alias(profiles, "braider");
  const rows = await db
    .select({ b: bookings, title: services.title, price: services.price, braiderName: braider.fullName })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .innerJoin(braider, eq(braider.id, bookings.braiderId))
    .where(eq(bookings.clientId, profile.id))
    .orderBy(desc(bookings.requestedAt));

  const upcoming = rows.filter((r) => r.b.status === "approved" || r.b.status === "pending");
  const past = rows.filter((r) => r.b.status === "completed" || r.b.status === "declined" || r.b.status === "cancelled");

  return (
    <main className="mx-auto max-w-[1080px] animate-[zfade_.4s_ease_both] px-9 pb-16 pt-[34px]">
      <div className="mb-7 flex items-center gap-3.5">
        <Avatar name={profile.fullName} size={54} />
        <div>
          <h1 className="m-0 font-display text-[28px] text-ink">Welcome back, {profile.fullName.split(" ")[0]}</h1>
          <div className="text-sm text-muted">Client account</div>
        </div>
      </div>

      <h2 className="m-0 mb-3.5 font-display text-[20px] text-ink">Upcoming &amp; pending</h2>
      {upcoming.length === 0 ? (
        <div className="mb-9 rounded-[18px] border border-line bg-surface p-10 text-center text-sm text-muted">
          No upcoming appointments. <a href="/browse" className="font-semibold text-primary hover:underline">Find a braider →</a>
        </div>
      ) : (
        <div className="mb-9 flex flex-col gap-3">
          {upcoming.map(({ b, title, price, braiderName }) => (
            <div key={b.id} className="flex items-center gap-[22px] rounded-[18px] border border-line bg-surface p-[22px] shadow-soft">
              <Weave className="size-24 shrink-0 rounded-[14px]" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[18px] font-semibold capitalize text-ink">{title}</span>
                  <Badge status={b.status} />
                </div>
                <div className="my-1.5 text-[15px] text-[#6a5c4c]">with {braiderName}</div>
                <div className="text-sm text-muted">📅 {new Date(b.requestedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</div>
              </div>
              <div className="flex flex-col items-end gap-2.5">
                <span className="font-display text-[24px] text-ink">${Number(price).toFixed(0)}</span>
                <form action={async () => { "use server"; await cancelBooking(b.id); }}>
                  <button className="cursor-pointer rounded-full border border-[#ddccb4] px-[18px] py-2 text-sm font-semibold text-espresso transition-colors hover:bg-canvas">Cancel</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <>
          <h2 className="m-0 mb-3.5 font-display text-[20px] text-ink">Past</h2>
          <div className="flex flex-col gap-3">
            {past.map(({ b, title, braiderName }) => (
              <div key={b.id} className="flex items-center justify-between rounded-[14px] border border-[#ebe0ce] bg-surface p-[15px_18px]">
                <div className="flex items-center gap-3.5">
                  <Avatar name={braiderName} size={42} />
                  <div>
                    <div className="text-[15px] font-semibold capitalize text-ink">{title}</div>
                    <div className="text-[13px] text-muted">{braiderName} · {new Date(b.requestedAt).toLocaleDateString([], { dateStyle: "medium" })}</div>
                  </div>
                </div>
                <Badge status={b.status} />
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
