import Link from "next/link";
import { notFound } from "next/navigation";
import { getBraiderDetail } from "@/lib/queries";
import { BookingForm } from "@/app/(client)/braider/[id]/booking-form";
import { Avatar, Weave } from "@/components/ui";

export default async function BraiderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getBraiderDetail(id);
  if (!data) notFound();
  const bp = data.braider.braider_profiles;
  const name = data.braider.profiles.fullName;
  const photos = bp.portfolioUrls;
  const specialty = data.services[0]?.styleType;

  return (
    <main className="mx-auto max-w-[1080px] animate-[zfade_.4s_ease_both] px-9 pb-16 pt-7">
      <Link href="/browse" className="mb-[18px] inline-block text-sm text-muted hover:text-espresso">← Back to braiders</Link>

      {/* gallery */}
      <div className="mb-[26px] grid grid-cols-1 gap-2.5 overflow-hidden rounded-[20px] sm:grid-cols-[2fr_1fr_1fr] sm:grid-rows-[140px_140px]">
        <div className="sm:row-span-2">
          {photos[0]
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={photos[0]} alt="" className="size-full object-cover" />
            : <Weave className="size-full min-h-[140px]" label="portfolio" />}
        </div>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="relative hidden sm:block">
            {photos[i]
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={photos[i]} alt="" className="size-full object-cover" />
              : <Weave className="size-full" />}
            {i === 4 && photos.length > 5 && (
              <span className="absolute bottom-2.5 right-2.5 rounded-full bg-espresso/85 px-2.5 py-1 text-xs text-canvas">+{photos.length - 5} photos</span>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_360px]">
        {/* left */}
        <div>
          <div className="flex items-start gap-[18px] border-b border-[#ebe0ce] pb-6">
            <Avatar name={name} size={72} />
            <div className="flex-1">
              <div className="flex items-center gap-2.5">
                <h1 className="m-0 font-display text-[32px] text-ink">{name}</h1>
                <span className="rounded-full bg-espresso/90 px-2.5 py-1 text-xs font-semibold text-[#f0d9a8]">✦ Verified</span>
              </div>
              <div className="mt-1.5 text-[15px] capitalize text-[#6a5c4c]">
                {specialty ? `${specialty} specialist` : "Braiding services"}{bp.yearsExperience > 0 && ` · ${bp.yearsExperience} yrs experience`}
              </div>
              {bp.location && <div className="mt-3 flex gap-4 text-sm text-[#5f5142]">📍 {bp.location}</div>}
            </div>
          </div>

          {bp.bio && (
            <div className="border-b border-[#ebe0ce] py-6">
              <p className="m-0 text-[16px] leading-[1.65] text-[#4f4234]">{bp.bio}</p>
            </div>
          )}

          <div className="pb-2 pt-6">
            <h2 className="m-0 mb-4 font-display text-[22px] text-ink">Services</h2>
            {data.services.length === 0 ? (
              <p className="text-sm text-muted">No active services right now.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {data.services.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-[14px] border border-[#ebe0ce] bg-surface p-[16px_18px]">
                    <div>
                      <div className="text-[16px] font-semibold capitalize text-ink">{s.title}</div>
                      <div className="mt-1 text-[13px] text-muted">⏱ {s.durationMinutes} min{s.description ? ` · ${s.description}` : ""}</div>
                    </div>
                    <span className="ml-4 shrink-0 font-mono text-[17px] font-medium text-ink">${Number(s.price).toFixed(0)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* right booking card */}
        <aside>
          <BookingForm braiderId={id} services={data.services} />
        </aside>
      </div>
    </main>
  );
}
