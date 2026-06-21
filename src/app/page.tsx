import Link from "next/link";
import { Search, ShieldCheck, CalendarCheck, Sparkles } from "lucide-react";
import { Weave } from "@/components/ui";

const STYLES = ["Knotless braids", "Box braids", "Cornrows", "Locs", "Twists", "Feed-in braids"];

const STEPS = [
  { icon: Search, title: "Discover", body: "Browse admin-vetted braiders near you and explore real portfolios." },
  { icon: CalendarCheck, title: "Request", body: "Pick a service and time, add a note, and send your request." },
  { icon: ShieldCheck, title: "Get braided", body: "Your braider approves, and you both get a confirmation by email." },
];

export default function Home() {
  return (
    <main className="animate-[zfade_.4s_ease_both]">
      {/* hero */}
      <section className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-12 px-9 pb-10 pt-[70px] lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[13px] font-semibold text-accent">
            <Sparkles className="size-3.5" aria-hidden /> Every braider is admin-vetted
          </span>
          <h1 className="m-0 mb-5 font-display text-[clamp(44px,6vw,68px)] leading-[1.02] tracking-[-1px] text-ink">
            Find a braider who<br />
            <span className="italic text-primary">gets your hair.</span>
          </h1>
          <p className="m-0 mb-8 max-w-[520px] text-[18px] leading-[1.55] text-[#6a5c4c]">
            Book knotless braids, locs, twists and more with trusted stylists. Real portfolios, honest pricing, no surprises.
          </p>

          {/* search → browse */}
          <form action="/browse" className="flex max-w-[560px] flex-wrap items-center gap-2 rounded-[18px] border border-line bg-surface p-2.5 shadow-soft">
            <div className="min-w-[150px] flex-[2] px-4 py-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#9a8a76]">Style</label>
              <input name="style" placeholder="Knotless box braids" className="w-full bg-transparent text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none" />
            </div>
            <div className="my-1.5 hidden w-px self-stretch bg-[#ece1d0] sm:block" />
            <div className="min-w-[150px] flex-[2] px-4 py-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#9a8a76]">Location</label>
              <input name="location" placeholder="Brooklyn, NY" className="w-full bg-transparent text-[15px] text-ink placeholder:text-[#c3b6a2] focus:outline-none" />
            </div>
            <button className="ml-auto cursor-pointer rounded-xl bg-primary px-6 py-3.5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted">Popular:</span>
            {STYLES.slice(0, 4).map((s) => (
              <Link key={s} href={`/browse?style=${encodeURIComponent(s)}`} className="rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-[#5f5142] transition-colors hover:border-primary hover:text-primary">
                {s}
              </Link>
            ))}
          </div>
        </div>

        {/* collage */}
        <div className="hidden grid-cols-2 grid-rows-2 gap-3 lg:grid lg:h-[420px]">
          <Weave className="row-span-2 rounded-[20px]" label="portfolio" />
          <Weave className="rounded-[20px]" />
          <div className="flex flex-col justify-center gap-1 rounded-[20px] bg-espresso p-6 text-canvas">
            <span className="font-display text-[40px] leading-none text-[#e9c98f]">Zuri</span>
            <span className="size-2 rounded-full bg-accent-bright" />
            <p className="mt-2 text-sm text-[#d8c9b4]">Braids, locs &amp; twists — booked with confidence.</p>
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-[1180px] px-9 py-16">
        <h2 className="m-0 mb-8 text-center font-display text-[34px] text-ink">How Zuri works</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <div key={title} className="rounded-[18px] border border-[#ebe0ce] bg-surface p-7 shadow-soft">
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-[14px] bg-primary-soft text-primary">
                  <Icon className="size-5" aria-hidden />
                </div>
                <span className="font-display text-[28px] text-[#e7dac6]">0{i + 1}</span>
              </div>
              <h3 className="mt-4 font-display text-[22px] text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* braider CTA band */}
      <section className="mx-auto max-w-[1180px] px-9 pb-20">
        <div className="relative overflow-hidden rounded-[24px] bg-espresso p-10 text-canvas sm:p-14">
          <div className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(135deg,rgba(255,255,255,0.03)_0_16px,transparent_16px_32px)]" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-[540px]">
              <h2 className="m-0 mb-3 font-display text-[34px] leading-tight">
                Are you a braider?<br />
                <span className="italic text-[#e9c98f]">Fill your chair.</span>
              </h2>
              <p className="m-0 text-[16px] leading-relaxed text-[#d8c9b4]">
                List your services, show your portfolio, and take booking requests — all in one place. Free to join.
              </p>
            </div>
            <Link href="/signup" className="cursor-pointer rounded-xl bg-primary px-7 py-4 text-[16px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
              Join as a braider
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
