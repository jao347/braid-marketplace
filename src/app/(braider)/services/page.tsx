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
    <main className="mx-auto max-w-[760px] animate-[zfade_.4s_ease_both] px-9 pb-16 pt-[34px]">
      <h1 className="m-0 mb-1.5 font-display text-[28px] text-ink">Your services</h1>
      <p className="m-0 mb-7 text-[15px] text-muted">Listings clients can request to book.</p>

      <div className="mb-8 rounded-[18px] border border-line bg-surface p-6 shadow-soft">
        <h2 className="m-0 mb-4 font-display text-[20px] text-ink">Add a service</h2>
        <ServiceForm />
      </div>

      {rows.length === 0 ? (
        <div className="rounded-[16px] border border-line bg-surface p-8 text-center text-sm text-muted">No services yet — add your first above.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((s) => (
            <div key={s.id} className={`flex items-center justify-between rounded-[14px] border border-[#ebe0ce] bg-surface p-[16px_18px] ${s.isActive ? "" : "opacity-60"}`}>
              <div>
                <div className="flex items-center gap-2 text-[16px] font-semibold capitalize text-ink">
                  {s.title}
                  {!s.isActive && <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-medium text-muted">inactive</span>}
                </div>
                <div className="mt-1 text-[13px] text-muted">⏱ {s.durationMinutes} min · <span className="capitalize">{s.styleType}</span></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-[17px] font-medium text-ink">${Number(s.price).toFixed(0)}</span>
                <form action={async () => { "use server"; await toggleServiceActive(s.id, !s.isActive); }}>
                  <button className="cursor-pointer rounded-full border border-[#ddccb4] px-4 py-2 text-sm font-semibold text-espresso transition-colors hover:bg-canvas">
                    {s.isActive ? "Deactivate" : "Activate"}
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
