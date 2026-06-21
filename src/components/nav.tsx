import Link from "next/link";
import { getProfile } from "@/lib/auth";
import { signOut } from "@/app/(auth)/actions";
import { Container, Avatar } from "@/components/ui";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="cursor-pointer text-[15px] font-medium text-espresso/70 transition-colors hover:text-espresso">
      {children}
    </Link>
  );
}

export async function Nav() {
  const profile = await getProfile();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/[0.82] backdrop-blur-md">
      <Container className="flex h-[70px] max-w-[1180px] items-center justify-between">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-baseline gap-[3px]">
            <span className="font-display text-[27px] tracking-tight text-espresso">Zuri</span>
            <span className="size-[7px] -translate-y-px rounded-full bg-primary" aria-hidden />
          </Link>
          <nav className="hidden items-center gap-7 sm:flex">
            {profile?.role !== "braider" && profile?.role !== "admin" && <NavLink href="/browse">Browse braiders</NavLink>}
            {profile?.role === "client" && <NavLink href="/bookings">My bookings</NavLink>}
            {profile?.role === "braider" && (
              <>
                <NavLink href="/dashboard">Studio</NavLink>
                <NavLink href="/services">Services</NavLink>
                <NavLink href="/requests">Requests</NavLink>
              </>
            )}
            {profile?.role === "admin" && (
              <>
                <NavLink href="/admin">Overview</NavLink>
                <NavLink href="/admin/braiders">Verification</NavLink>
              </>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-3.5">
          {!profile ? (
            <>
              <NavLink href="/login">Sign in</NavLink>
              <Link href="/signup" className="rounded-full bg-espresso px-5 py-2.5 text-sm font-semibold text-canvas transition-opacity hover:opacity-90">
                Get started
              </Link>
            </>
          ) : (
            <>
              <span className="hidden text-sm text-muted sm:inline">{profile.fullName}</span>
              <Avatar name={profile.fullName} size={40} />
              <form action={signOut}>
                <button className="cursor-pointer rounded-full px-3 py-2 text-sm font-semibold text-espresso/70 transition-colors hover:text-espresso">Sign out</button>
              </form>
            </>
          )}
        </div>
      </Container>
    </header>
  );
}
