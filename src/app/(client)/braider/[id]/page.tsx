import { notFound } from "next/navigation";
import { MapPin, Clock } from "lucide-react";
import { getBraiderDetail } from "@/lib/queries";
import { BookingForm } from "@/app/(client)/braider/[id]/booking-form";
import { Container, Card } from "@/components/ui";

export default async function BraiderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getBraiderDetail(id);
  if (!data) notFound();
  const bp = data.braider.braider_profiles;
  const name = data.braider.profiles.fullName;

  return (
    <main className="flex-1 py-10">
      <Container className="space-y-8">
        <Card className="p-8">
          <h1 className="text-3xl font-semibold tracking-tight">{name}</h1>
          {bp.location && (
            <p className="mt-1 flex items-center gap-1.5 text-muted">
              <MapPin className="size-4" aria-hidden /> {bp.location}
            </p>
          )}
          {bp.bio && <p className="mt-4 max-w-2xl leading-relaxed text-ink/90">{bp.bio}</p>}
        </Card>

        {bp.portfolioUrls.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Portfolio</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {bp.portfolioUrls.map((u) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={u} src={u} alt="" className="aspect-square w-full rounded-[var(--radius)] object-cover ring-1 ring-line" />
              ))}
            </div>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Services</h2>
          {data.services.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted">No active services right now.</Card>
          ) : (
            <ul className="space-y-4">
              {data.services.map((s) => (
                <Card key={s.id} className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{s.title}</p>
                      <p className="mt-0.5 text-sm capitalize text-muted">{s.styleType}</p>
                      {s.description && <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{s.description}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-display text-lg font-semibold text-primary tabular-nums">${Number(s.price).toFixed(2)}</p>
                      <p className="flex items-center justify-end gap-1 text-sm text-muted">
                        <Clock className="size-3.5" aria-hidden /> {s.durationMinutes} min
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 border-t border-line pt-4">
                    <BookingForm braiderId={id} serviceId={s.id} />
                  </div>
                </Card>
              ))}
            </ul>
          )}
        </section>
      </Container>
    </main>
  );
}
