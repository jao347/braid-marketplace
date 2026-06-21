import { notFound } from "next/navigation";
import { getBraiderDetail } from "@/lib/queries";
import { BookingForm } from "@/app/(client)/braider/[id]/booking-form";

export default async function BraiderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getBraiderDetail(id);
  if (!data) notFound();
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">{data.braider.profiles.fullName}</h1>
      <p className="text-gray-600">{data.braider.braider_profiles.location}</p>
      <p>{data.braider.braider_profiles.bio}</p>
      <div className="flex flex-wrap gap-2">
        {data.braider.braider_profiles.portfolioUrls.map((u) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={u} src={u} alt="" className="h-32 w-32 object-cover" />
        ))}
      </div>
      <h2 className="text-xl font-medium">Services</h2>
      <ul className="space-y-3">
        {data.services.map((s) => (
          <li key={s.id} className="border p-3">
            <div className="flex justify-between">
              <span>{s.title} · {s.styleType}</span>
              <span>${Number(s.price).toFixed(2)} · {s.durationMinutes}m</span>
            </div>
            <BookingForm braiderId={id} serviceId={s.id} />
          </li>
        ))}
      </ul>
    </main>
  );
}
