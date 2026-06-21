import { NextResponse, type NextRequest } from "next/server";
import { createServerClient as createSSR } from "@supabase/ssr";
import type { Role } from "@/lib/auth";

export function routeRoleFor(pathname: string): Role | null {
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/services") || pathname.startsWith("/requests")) return "braider";
  if (pathname.startsWith("/bookings")) return "client";
  return null;
}

export async function middleware(req: NextRequest) {
  const required = routeRoleFor(req.nextUrl.pathname);
  if (!required) return NextResponse.next();

  const res = NextResponse.next();
  const supabase = createSSR(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (toSet) => toSet.forEach(({ name, value, options }) =>
          res.cookies.set(name, value, options)),
      },
    },
  );
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.redirect(new URL("/login", req.url));
  // Fine-grained role enforcement also happens in each page via requireRole().
  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/services/:path*", "/requests/:path*", "/bookings/:path*"],
};
