import Link from "next/link";
import { getApprovedBraiders } from "@/lib/queries";

export default async function BrowsePage({ searchParams }: { searchParams: Promise<{ location?: string; style?: string }> }) {
  const params = await searchParams;
  const braiders = await getApprovedBraiders(params);
  return (
    <main className="mx-auto max-w-4xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Find a braider</h1>
      <form className="flex gap-2">
        <input name="location" placeholder="Location" defaultValue={params.location} className="border p-2" />
        <input name="style" placeholder="Style" defaultValue={params.style} className="border p-2" />
        <button className="bg-black px-4 text-white">Search</button>
      </form>
      <ul className="grid gap-3 sm:grid-cols-2">
        {braiders.map((b) => (
          <li key={b.id} className="border p-4">
            <Link href={`/braider/${b.id}`} className="font-medium underline">{b.fullName}</Link>
            <p className="text-sm text-gray-600">{b.location}</p>
            <p className="text-sm">{b.bio}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
