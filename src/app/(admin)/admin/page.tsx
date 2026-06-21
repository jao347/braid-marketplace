import Link from "next/link";
import { sql } from "drizzle-orm";
import { Users, Scissors, CalendarDays, ArrowRight } from "lucide-react";
import { db } from "@/db/client";
import { profiles, bookings } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { summarizeCounts } from "./summary";
import { Container, Card, PageHeader } from "@/components/ui";

export default async function AdminHome() {
  await requireRole("admin");
  const roleRows = await db.select({ role: profiles.role }).from(profiles);
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(bookings);
  const counts = summarizeCounts({ roles: roleRows.map((r) => r.role), bookingCount: Number(count) });

  const stats = [
    { label: "Clients", value: counts.clients, icon: Users },
    { label: "Braiders", value: counts.braiders, icon: Scissors },
    { label: "Bookings", value: counts.bookings, icon: CalendarDays },
  ];

  return (
    <main className="flex-1 py-10">
      <Container className="space-y-8">
        <PageHeader title="Admin" subtitle="Platform overview and moderation." />
        <div className="grid gap-5 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon }) => (
            <Card key={label} className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">{label}</span>
                <Icon className="size-5 text-primary" aria-hidden />
              </div>
              <p className="mt-2 font-display text-4xl font-semibold tabular-nums">{value}</p>
            </Card>
          ))}
        </div>
        <Link href="/admin/braiders" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
          Review braider profiles <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Container>
    </main>
  );
}
