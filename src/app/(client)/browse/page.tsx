import Link from "next/link";
import { getApprovedBraiders } from "@/lib/queries";
import { Weave, initials } from "@/components/ui";

export default async function BrowsePage({ searchParams }: { searchParams: Promise<{ location?: string; style?: string }> }) {
  const params = await searchParams;
  const braiders = await getApprovedBraiders(params);

  return (
    <main className="animate-[zfade_.4s_ease_both]">
      {/* hero */}
      <section className="mx-auto max-w-[1180px] px-9 pb-7 pt-[54px]">
        <div className="flex flex-wrap items-end justify-between gap-12">
          <div className="max-w-[640px]">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[13px] font-semibold text-accent">
              <span className="size-1.5 rounded-full bg-accent-bright" /> {braiders.length}+ vetted braiders near you
            </span>
            <h1 className="m-0 mb-[18px] font-display text-[58px] leading-[1.02] tracking-[-1px] text-ink">
              Find a braider who<br />
              <span className="italic text-primary">gets your hair.</span>
            </h1>
            <p className="m-0 max-w-[520px] text-[18px] leading-[1.55] text-[#6a5c4c]">
              Book knotless braids, locs, twists and more with trusted stylists. Real portfolios, honest pricing, no surprises.
            </p>
          </div>
          <div className="flex gap-[30px] pb-1.5">
            <div>
              <div className="font-display text-[34px] text-ink">{braiders.length}</div>
              <div className="text-[13px] text-muted">braiders</div>
            </div>
            <div className="w-px bg-line" />
            <div>
              <div className="font-display text-[34px] text-ink">100%</div>
              <div className="text-[13px] text-muted">admin-vetted</div>
            </div>
          </div>
        </div>

        {/* search bar */}
        <form className="mt-8 flex max-w-[880px] flex-wrap items-center gap-2 rounded-[18px] border border-line bg-surface p-2.5 shadow-soft">
          <div className="min-w-[180px] flex-[2] px-4 py-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#9a8a76]">Style</label>
            <input name="style" defaultValue={params.style} placeholder="Knotless box braids" className="w-full bg-transparent text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none" />
          </div>
          <div className="my-1.5 hidden w-px self-stretch bg-[#ece1d0] sm:block" />
          <div className="min-w-[180px] flex-[2] px-4 py-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#9a8a76]">Location</label>
            <input name="location" defaultValue={params.location} placeholder="Brooklyn, NY" className="w-full bg-transparent text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none" />
          </div>
          <button className="ml-auto cursor-pointer rounded-xl bg-primary px-6 py-4 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
            Search
          </button>
        </form>
      </section>

      {/* grid */}
      <section className="mx-auto max-w-[1180px] px-9 pb-16 pt-5">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="m-0 font-display text-[25px] text-ink">
            {params.location ? `Braiders near ${params.location}` : "Braiders near you"}
          </h2>
          <span className="text-sm text-muted">{braiders.length} result{braiders.length === 1 ? "" : "s"}</span>
        </div>

        {braiders.length === 0 ? (
          <div className="rounded-[18px] border border-line bg-surface p-16 text-center">
            <p className="font-display text-xl text-ink">No braiders found</p>
            <p className="mt-1 text-sm text-muted">Try a different location or style.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {braiders.map((b) => (
              <Link key={b.id} href={`/braider/${b.id}`} className="group block overflow-hidden rounded-[18px] border border-[#ebe0ce] bg-surface shadow-soft transition-transform hover:-translate-y-0.5">
                <div className="relative h-[194px]">
                  {b.portfolioUrls[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.portfolioUrls[0]} alt="" className="size-full object-cover" />
                  ) : (
                    <Weave className="size-full" label={initials(b.fullName)} />
                  )}
                  <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-espresso/90 px-2.5 py-1 text-[11px] font-semibold text-[#f0d9a8]">✦ Verified</span>
                </div>
                <div className="p-[16px_18px_18px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="m-0 text-[17px] font-semibold text-ink group-hover:text-primary">{b.fullName}</h3>
                    {b.yearsExperience > 0 && <span className="whitespace-nowrap text-[13px] text-muted">{b.yearsExperience} yrs</span>}
                  </div>
                  <div className="my-[5px_0_12px] text-sm capitalize text-[#6a5c4c]">{b.specialty ?? b.bio?.slice(0, 48) ?? "Braiding services"}</div>
                  {b.location && (
                    <div className="mb-3.5 flex items-center gap-1.5 text-[13px] text-muted">📍 {b.location}</div>
                  )}
                  <div className="flex items-center justify-between border-t border-[#f0e7d8] pt-3">
                    <span className="text-[15px] text-ink">
                      {b.fromPrice ? <>from <strong className="font-mono text-[16px]">${Number(b.fromPrice).toFixed(0)}</strong></> : "View services"}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
