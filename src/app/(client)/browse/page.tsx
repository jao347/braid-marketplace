import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { getApprovedBraiders } from "@/lib/queries";
import { Container, Card, Input, Button, PageHeader } from "@/components/ui";

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

export default async function BrowsePage({ searchParams }: { searchParams: Promise<{ location?: string; style?: string }> }) {
  const params = await searchParams;
  const braiders = await getApprovedBraiders(params);
  return (
    <main className="flex-1 py-10">
      <Container className="space-y-8">
        <PageHeader title="Find a braider" subtitle="Browse approved braiders and request a booking." />

        <form className="flex flex-col gap-3 sm:flex-row">
          <Input name="location" placeholder="Location (e.g. Brooklyn)" defaultValue={params.location} className="sm:flex-1" />
          <Input name="style" placeholder="Style (e.g. knotless)" defaultValue={params.style} className="sm:flex-1" />
          <Button type="submit" className="sm:w-auto"><Search className="size-4" aria-hidden /> Search</Button>
        </form>

        {braiders.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="font-medium">No braiders found</p>
            <p className="mt-1 text-sm text-muted">Try a different location or style filter.</p>
          </Card>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {braiders.map((b) => (
              <li key={b.id}>
                <Link href={`/braider/${b.id}`} className="group block h-full">
                  <Card className="flex h-full flex-col p-6 transition-shadow group-hover:shadow-[0_8px_30px_-12px_rgb(31_26_23/0.25)]">
                    <div className="flex items-center gap-3">
                      {b.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.avatarUrl} alt="" className="size-12 rounded-full object-cover ring-1 ring-line" />
                      ) : (
                        <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft font-medium text-primary">
                          {initials(b.fullName)}
                        </span>
                      )}
                      <div>
                        <p className="font-medium group-hover:text-primary">{b.fullName}</p>
                        {b.location && (
                          <p className="flex items-center gap-1 text-sm text-muted">
                            <MapPin className="size-3.5" aria-hidden /> {b.location}
                          </p>
                        )}
                      </div>
                    </div>
                    {b.bio && <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">{b.bio}</p>}
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}
