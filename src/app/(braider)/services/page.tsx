import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { ServiceForm } from "./service-form";
import { toggleServiceActive } from "./actions";

export default async function ServicesPage() {
  const profile = await requireRole("braider");
  const rows = await db.select().from(services).where(eq(services.braiderId, profile.id));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Your services</h1>
      <ServiceForm />
      <ul className="space-y-2">
        {rows.map((s) => (
          <li key={s.id} className="flex items-center justify-between border p-3">
            <span>{s.title} — ${Number(s.price).toFixed(2)} · {s.durationMinutes}m {s.isActive ? "" : "(inactive)"}</span>
            <form action={async () => { "use server"; await toggleServiceActive(s.id, !s.isActive); }}>
              <button className="border px-3 py-1">{s.isActive ? "Deactivate" : "Activate"}</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
