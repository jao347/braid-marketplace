import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-10 text-center space-y-4">
      <h1 className="text-3xl font-bold">Book a braider near you</h1>
      <p>Discover braiders, view their work, and request a booking.</p>
      <div className="flex justify-center gap-3">
        <Link href="/browse" className="bg-black px-5 py-2 text-white">Find a braider</Link>
        <Link href="/signup" className="border px-5 py-2">Join as a braider</Link>
      </div>
    </main>
  );
}
