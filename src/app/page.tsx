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
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary-soft/60 to-canvas" aria-hidden />
        <Container className="py-20 sm:py-28 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-medium text-primary ring-1 ring-line">
            <Sparkles className="size-3.5" aria-hidden /> Find your next style
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Book a braider <span className="text-primary">near you</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
            Discover talented braiders, view their work, and request a booking — all in one place.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/browse" className={btn("primary")}>Find a braider</Link>
            <Link href="/signup" className={btn("secondary")}>Join as a braider</Link>
          </div>
        </Container>
      </section>

      <Container className="pb-24">
        <div className="grid gap-5 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="p-6">
              <div className="flex size-11 items-center justify-center rounded-[var(--radius)] bg-primary-soft text-primary">
                <Icon className="size-5" aria-hidden />
              </div>
              <h2 className="mt-4 text-xl font-semibold">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
            </Card>
          ))}
        </div>
      </Container>
    </main>
  );
}
