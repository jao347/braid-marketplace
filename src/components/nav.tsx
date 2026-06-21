import Link from "next/link";
import { LogOut } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { signOut } from "@/app/(auth)/actions";
import { Container, btn } from "@/components/ui";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-primary-soft hover:text-primary">
      {children}
    </Link>
  );
}

export async function Nav() {
  const profile = await getProfile();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-1.5 font-display text-2xl tracking-tight text-ink">
          Zuri <span className="inline-block size-2 rounded-full bg-[color:var(--color-accent-bright)]" aria-hidden />
        </Link>
        <nav className="flex items-center gap-1">
          {!profile && (
            <>
              <NavLink href="/login">Log in</NavLink>
              <Link href="/signup" className={btn("primary", "px-4")}>Sign up</Link>
            </>
          )}
          {profile?.role === "client" && (
            <>
              <NavLink href="/browse">Browse</NavLink>
              <NavLink href="/bookings">My bookings</NavLink>
            </>
          )}
          {profile?.role === "braider" && (
            <>
              <NavLink href="/dashboard">Profile</NavLink>
              <NavLink href="/services">Services</NavLink>
              <NavLink href="/requests">Requests</NavLink>
            </>
          )}
          {profile?.role === "admin" && <NavLink href="/admin">Admin</NavLink>}
          {profile && (
            <form action={signOut}>
              <button className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted transition-colors hover:text-ink" aria-label="Sign out">
                <LogOut className="size-4" aria-hidden /> Sign out
              </button>
            </form>
          )}
        </nav>
      </Container>
    </header>
  );
}
