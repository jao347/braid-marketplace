import Link from "next/link";
import { getProfile } from "@/lib/auth";
import { signOut } from "@/app/(auth)/actions";

export async function Nav() {
  const profile = await getProfile();
  return (
    <nav className="flex items-center gap-4 border-b p-4">
      <Link href="/" className="font-semibold">Braids</Link>
      {!profile && <><Link href="/login">Log in</Link><Link href="/signup">Sign up</Link></>}
      {profile?.role === "client" && <><Link href="/browse">Browse</Link><Link href="/bookings">My bookings</Link></>}
      {profile?.role === "braider" && <><Link href="/dashboard">Profile</Link><Link href="/services">Services</Link><Link href="/requests">Requests</Link></>}
      {profile?.role === "admin" && <Link href="/admin">Admin</Link>}
      {profile && <form action={signOut}><button className="underline">Sign out</button></form>}
    </nav>
  );
}
