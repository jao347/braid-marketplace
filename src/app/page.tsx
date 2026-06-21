import Link from "next/link";
import { Search, CalendarCheck, Sparkles } from "lucide-react";
import { Container, btn, Card } from "@/components/ui";

const STEPS = [
  { icon: Search, title: "Discover", body: "Browse approved braiders near you and explore their portfolios." },
  { icon: Sparkles, title: "Choose a style", body: "Compare services, styles, durations and prices in one place." },
  { icon: CalendarCheck, title: "Request a booking", body: "Pick a time, send a request, and get a quick yes or no." },
];

export default function Home() {
  return (
    <main className="flex-1">
      <section className="bg-espresso text-[color:var(--color-canvas)]">
        <Container className="py-24 text-center sm:py-32">
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[color:var(--color-accent-bright)] ring-1 ring-white/15">
            <Sparkles className="size-3.5" aria-hidden /> Find your next style
          </span>
          <h1 className="mx-auto mt-6 flex max-w-3xl items-center justify-center gap-3 text-5xl leading-none sm:text-7xl">
            Zuri <span className="inline-block size-3 rounded-full bg-[color:var(--color-accent-bright)] sm:size-4" aria-hidden />
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">
            Discover talented braiders, view their work, and request a booking — all in one place.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/browse" className={btn("primary")}>Find a braider</Link>
            <Link href="/signup" className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius)] px-5 text-sm font-medium text-canvas ring-1 ring-white/25 transition-colors hover:bg-white/10">
              Join as a braider
            </Link>
          </div>
        </Container>
      </section>

      <Container className="py-20">
        <div className="grid gap-5 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="p-6">
              <div className="flex size-11 items-center justify-center rounded-[var(--radius)] bg-primary-soft text-primary">
                <Icon className="size-5" aria-hidden />
              </div>
              <h2 className="mt-4 text-2xl">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
            </Card>
          ))}
        </div>
      </Container>
    </main>
  );
}
