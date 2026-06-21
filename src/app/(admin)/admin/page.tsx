import Link from "next/link";
import { sql, eq, desc } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db/client";
import { profiles, bookings, services, braiderProfiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { summarizeCounts } from "./summary";
import { Badge } from "@/components/ui";

export default async function AdminHome() {
  await requireRole("admin");
  const roleRows = await db.select({ role: profiles.role }).from(profiles);
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(bookings);
  const [{ pending }] = await db.select({ pending: sql<number>`count(*)` }).from(braiderProfiles).where(eq(braiderProfiles.status, "pending"));
  const counts = summarizeCounts({ roles: roleRows.map((r) => r.role), bookingCount: Number(count) });

  const client = alias(profiles, "client");
  const braider = alias(profiles, "braider");
  const recent = await db
    .select({ b: bookings, service: services.title, amount: services.price, clientName: client.fullName, braiderName: braider.fullName })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .innerJoin(client, eq(client.id, bookings.clientId))
    .innerJoin(braider, eq(braider.id, bookings.braiderId))
    .orderBy(desc(bookings.createdAt))
    .limit(6);

  const stats = [
    { label: "Clients", value: counts.clients },
    { label: "Braiders", value: counts.braiders },
    { label: "Bookings", value: counts.bookings },
    { label: "Pending verification", value: Number(pending) },
  ];

  return (
    <main className="mx-auto max-w-[1180px] animate-[zfade_.4s_ease_both] px-9 pb-16 pt-[34px]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="m-0 font-display text-[28px] text-ink">Admin overview</h1>
          <div className="text-sm text-muted">Platform health</div>
        </div>
        <Link href="/admin/braiders" className="cursor-pointer rounded-full bg-espresso px-[18px] py-2.5 text-sm font-semibold text-canvas transition-opacity hover:opacity-90">
          Verification queue
        </Link>
      </div>

      <div className="mb-[30px] grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[16px] border border-[#ebe0ce] bg-surface p-5">
            <div className="mb-2.5 text-[13px] text-muted">{s.label}</div>
            <div className="font-display text-[32px] text-ink">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-[18px] border border-[#ebe0ce] bg-surface">
        <div className="flex items-center justify-between border-b border-[#f0e7d8] p-[18px_22px]">
          <h2 className="m-0 font-display text-[19px] text-ink">Recent bookings</h2>
        </div>
        <div className="grid grid-cols-[1.4fr_1.4fr_1fr_0.7fr_0.9fr] border-b border-[#f0e7d8] p-[11px_22px] text-xs font-semibold uppercase tracking-wide text-[#9a8a76]">
          <span>Client</span><span>Braider</span><span>Service</span><span>Amount</span><span>Status</span>
        </div>
        {recent.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">No bookings yet.</div>
        ) : (
          recent.map(({ b, service, amount, clientName, braiderName }) => (
            <div key={b.id} className="grid grid-cols-[1.4fr_1.4fr_1fr_0.7fr_0.9fr] items-center border-b border-[#f4ecdd] p-[14px_22px] text-sm text-[#3f342a] last:border-0">
              <span className="font-semibold text-ink">{clientName}</span>
              <span>{braiderName}</span>
              <span className="truncate capitalize text-[#7a6c5c]">{service}</span>
              <span className="font-mono font-medium">${Number(amount).toFixed(0)}</span>
              <span><Badge status={b.status} /></span>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
