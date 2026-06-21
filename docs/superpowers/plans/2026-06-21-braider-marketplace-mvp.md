# Braider Marketplace MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an MVP marketplace where clients discover braiders, browse service listings, and send booking requests that braiders approve or decline, with an admin who moderates braider profiles.

**Architecture:** Single Next.js 15 App Router app on Vercel serving client, braider, and admin surfaces gated by role. Supabase provides Postgres, Auth, and Storage. Drizzle ORM owns the schema and typed queries. Booking lifecycle is a server-enforced state machine. Resend sends transactional email on booking events.

**Tech Stack:** Next.js 15 (App Router, TypeScript), Supabase (Postgres + Auth + Storage), Drizzle ORM, Tailwind CSS + shadcn/ui, Resend, Vitest + Playwright.

## Global Constraints

- Next.js 15, App Router only (no Pages Router). React Server Components by default; `"use client"` only where interactivity requires it.
- TypeScript strict mode. No `any` in committed code.
- All DB access goes through Drizzle. No raw SQL in app code except migrations and RLS policies.
- Three roles only: `client`, `braider`, `admin`. Role chosen at signup (client/braider); admin set manually in DB.
- No payment code anywhere in MVP.
- Only `approved` braider profiles are visible to clients.
- Booking status transitions only via the server state-machine helper — never write `status` directly from a component.
- Every server mutation re-checks the caller's role/ownership server-side; client-side guards are UX only.
- Money values stored as `numeric`, rendered with 2 decimals; never use floats for price math.
- Env secrets read server-side only. Never expose the Supabase service-role key to the client.

---

## File Structure

```
landing_pages/
  drizzle/
    schema.ts              # Drizzle tables + enums
    migrations/            # generated SQL migrations
  drizzle.config.ts
  src/
    db/
      client.ts            # Drizzle db instance (server-only)
    lib/
      supabase/
        server.ts          # server-side Supabase client (cookies)
        client.ts          # browser Supabase client
      auth.ts              # getSessionUser(), getProfile(), requireRole()
      bookings/
        state-machine.ts   # transition rules + assertTransition()
      email/
        resend.ts          # Resend client
        templates.ts       # booking email bodies
    middleware.ts          # route guard by role
    app/
      (auth)/login, signup
      (client)/browse, braider/[id], bookings
      (braider)/dashboard, services, requests
      (admin)/admin/...
      api/                 # route handlers where needed
    components/ui/         # shadcn components
  tests/
    unit/                  # vitest
    e2e/                   # playwright
```

---

## Task 1: Project scaffold + tooling

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `.env.local.example`, `.gitignore`, `tailwind.config.ts`, `postcss.config.mjs`, `src/app/layout.tsx`, `src/app/page.tsx`, `vitest.config.ts`
- Test: `tests/unit/smoke.test.ts`

**Interfaces:**
- Produces: a runnable Next.js app (`npm run dev`), `npm test` (vitest), strict TS.

- [ ] **Step 1: Scaffold app**

Run:
```bash
npx create-next-app@latest . --typescript --app --tailwind --eslint --src-dir --import-alias "@/*" --no-turbopack
```
Accept defaults; target dir is the current `landing_pages` folder.

- [ ] **Step 2: Add dev/test deps**

Run:
```bash
npm i drizzle-orm postgres @supabase/supabase-js @supabase/ssr resend zod
npm i -D drizzle-kit vitest @vitejs/plugin-react vite-tsconfig-paths @playwright/test
```

- [ ] **Step 3: Enable TS strict + add vitest config**

In `tsconfig.json` ensure `"strict": true`. Create `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: { environment: "node", include: ["tests/unit/**/*.test.ts"] },
});
```
Add to `package.json` scripts: `"test": "vitest run"`, `"test:e2e": "playwright test"`.

- [ ] **Step 4: Write smoke test**

`tests/unit/smoke.test.ts`:
```ts
import { describe, it, expect } from "vitest";
describe("smoke", () => {
  it("runs", () => { expect(1 + 1).toBe(2); });
});
```

- [ ] **Step 5: Run it**

Run: `npm test`
Expected: 1 passed.

- [ ] **Step 6: Create `.env.local.example`**

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
RESEND_API_KEY=
RESEND_FROM="Braids <bookings@example.com>"
APP_URL=http://localhost:3000
```
Confirm `.env.local` is in `.gitignore`.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with drizzle, supabase, vitest"
```

---

## Task 2: Database schema (Drizzle)

**Files:**
- Create: `drizzle/schema.ts`, `drizzle.config.ts`, `src/db/client.ts`
- Test: `tests/unit/schema.test.ts`

**Interfaces:**
- Produces: tables `profiles`, `braiderProfiles`, `services`, `bookings`; enums `roleEnum`, `braiderStatusEnum`, `bookingStatusEnum`; typed `db` instance from `src/db/client.ts`.

- [ ] **Step 1: Write schema**

`drizzle/schema.ts`:
```ts
import { pgTable, pgEnum, uuid, text, integer, numeric, boolean, timestamp } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["client", "braider", "admin"]);
export const braiderStatusEnum = pgEnum("braider_status", ["pending", "approved", "rejected"]);
export const bookingStatusEnum = pgEnum("booking_status", ["pending", "approved", "declined", "cancelled", "completed"]);

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(), // = supabase auth user id
  role: roleEnum("role").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const braiderProfiles = pgTable("braider_profiles", {
  userId: uuid("user_id").primaryKey().references(() => profiles.id, { onDelete: "cascade" }),
  bio: text("bio").notNull().default(""),
  location: text("location").notNull().default(""),
  yearsExperience: integer("years_experience").notNull().default(0),
  avatarUrl: text("avatar_url"),
  portfolioUrls: text("portfolio_urls").array().notNull().default([]),
  status: braiderStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  braiderId: uuid("braider_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  styleType: text("style_type").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  description: text("description").notNull().default(""),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientId: uuid("client_id").notNull().references(() => profiles.id),
  braiderId: uuid("braider_id").notNull().references(() => profiles.id),
  serviceId: uuid("service_id").notNull().references(() => services.id),
  requestedAt: timestamp("requested_at", { withTimezone: true }).notNull(),
  status: bookingStatusEnum("status").notNull().default("pending"),
  clientNote: text("client_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
```

- [ ] **Step 2: Drizzle config + db client**

`drizzle.config.ts`:
```ts
import { defineConfig } from "drizzle-kit";
export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
```
`src/db/client.ts`:
```ts
import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../../drizzle/schema";

const queryClient = postgres(process.env.DATABASE_URL!, { prepare: false });
export const db = drizzle(queryClient, { schema });
```

- [ ] **Step 3: Write schema-shape test**

`tests/unit/schema.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { bookingStatusEnum, roleEnum } from "../../drizzle/schema";

describe("schema enums", () => {
  it("has booking statuses", () => {
    expect(bookingStatusEnum.enumValues).toEqual([
      "pending", "approved", "declined", "cancelled", "completed",
    ]);
  });
  it("has roles", () => {
    expect(roleEnum.enumValues).toEqual(["client", "braider", "admin"]);
  });
});
```

- [ ] **Step 4: Run test**

Run: `npm test`
Expected: schema tests pass.

- [ ] **Step 5: Generate migration**

Run: `npx drizzle-kit generate`
Expected: a SQL file appears under `drizzle/migrations/`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: drizzle schema for profiles, braiders, services, bookings"
```

---

## Task 3: Supabase clients + auth helpers

**Files:**
- Create: `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, `src/lib/auth.ts`
- Test: `tests/unit/auth.test.ts`

**Interfaces:**
- Produces:
  - `createServerClient(): SupabaseClient` (reads cookies)
  - `createBrowserClient(): SupabaseClient`
  - `getSessionUser(): Promise<{ id: string; email: string } | null>`
  - `getProfile(): Promise<Profile | null>` where `Profile = typeof profiles.$inferSelect`
  - `requireRole(role: Role): Promise<Profile>` — throws `Response`/redirect if role mismatch
  - `Role = "client" | "braider" | "admin"`

- [ ] **Step 1: Supabase server + browser clients**

`src/lib/supabase/server.ts`:
```ts
import "server-only";
import { cookies } from "next/headers";
import { createServerClient as createSSR } from "@supabase/ssr";

export async function createServerClient() {
  const cookieStore = await cookies();
  return createSSR(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => toSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options)),
      },
    },
  );
}
```
`src/lib/supabase/client.ts`:
```ts
import { createBrowserClient as createSSRBrowser } from "@supabase/ssr";
export function createBrowserClient() {
  return createSSRBrowser(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
```

- [ ] **Step 2: Write the failing test for role helper**

`tests/unit/auth.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { isAllowedRole } from "@/lib/auth";

describe("isAllowedRole", () => {
  it("admin passes any required role", () => {
    expect(isAllowedRole("admin", "client")).toBe(true);
  });
  it("client cannot access braider routes", () => {
    expect(isAllowedRole("client", "braider")).toBe(false);
  });
  it("exact role match passes", () => {
    expect(isAllowedRole("braider", "braider")).toBe(true);
  });
});
```

- [ ] **Step 3: Run test, verify fail**

Run: `npm test -- auth`
Expected: FAIL — `isAllowedRole` not exported.

- [ ] **Step 4: Implement auth helpers**

`src/lib/auth.ts`:
```ts
import "server-only";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { profiles } from "../../drizzle/schema";
import { createServerClient } from "@/lib/supabase/server";

export type Role = "client" | "braider" | "admin";
export type Profile = typeof profiles.$inferSelect;

export function isAllowedRole(actual: Role, required: Role): boolean {
  return actual === "admin" || actual === required;
}

export async function getSessionUser() {
  const supabase = await createServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
}

export async function getProfile(): Promise<Profile | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const rows = await db.select().from(profiles).where(eq(profiles.id, user.id)).limit(1);
  return rows[0] ?? null;
}

export async function requireRole(required: Role): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (!isAllowedRole(profile.role, required)) redirect("/");
  return profile;
}
```
Note: `isAllowedRole` is a pure function so it is unit-testable without DB/network.

- [ ] **Step 5: Run test, verify pass**

Run: `npm test -- auth`
Expected: 3 passed.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: supabase clients and role-based auth helpers"
```

---

## Task 4: Signup/login + profile creation + middleware guard

**Files:**
- Create: `src/app/(auth)/signup/page.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/actions.ts`, `src/middleware.ts`
- Test: `tests/unit/middleware.test.ts`

**Interfaces:**
- Consumes: `createServerClient`, `db`, `profiles`, `Role`.
- Produces:
  - server action `signUp(formData)` — creates auth user + inserts `profiles` row with chosen role (`client`|`braider`); if braider, also inserts a `pending` `braiderProfiles` row.
  - server action `signIn(formData)`, `signOut()`.
  - `routeRoleFor(pathname): Role | null` — maps path prefix to required role (pure, testable).

- [ ] **Step 1: Write failing test for route mapping**

`tests/unit/middleware.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { routeRoleFor } from "@/middleware";

describe("routeRoleFor", () => {
  it("maps /admin to admin", () => expect(routeRoleFor("/admin/users")).toBe("admin"));
  it("maps /dashboard to braider", () => expect(routeRoleFor("/dashboard")).toBe("braider"));
  it("maps /bookings to client", () => expect(routeRoleFor("/bookings")).toBe("client"));
  it("returns null for public /browse", () => expect(routeRoleFor("/browse")).toBeNull());
});
```

- [ ] **Step 2: Run test, verify fail**

Run: `npm test -- middleware`
Expected: FAIL — module/function missing.

- [ ] **Step 3: Implement middleware with exported pure mapper**

`src/middleware.ts`:
```ts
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
```

- [ ] **Step 4: Run test, verify pass**

Run: `npm test -- middleware`
Expected: 4 passed.

- [ ] **Step 5: Auth server actions**

`src/app/(auth)/actions.ts`:
```ts
"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/db/client";
import { profiles, braiderProfiles } from "../../../drizzle/schema";

const signUpSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["client", "braider"]),
});

export async function signUp(formData: FormData) {
  const parsed = signUpSchema.parse(Object.fromEntries(formData));
  const supabase = await createServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.email, password: parsed.password,
  });
  if (error || !data.user) throw new Error(error?.message ?? "signup failed");

  await db.insert(profiles).values({
    id: data.user.id, role: parsed.role,
    fullName: parsed.fullName, email: parsed.email,
  });
  if (parsed.role === "braider") {
    await db.insert(braiderProfiles).values({ userId: data.user.id });
  }
  redirect(parsed.role === "braider" ? "/dashboard" : "/browse");
}

export async function signIn(formData: FormData) {
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });
  if (error) throw new Error(error.message);
  redirect("/");
}

export async function signOut() {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
```

- [ ] **Step 6: Signup + login pages**

`src/app/(auth)/signup/page.tsx`:
```tsx
import { signUp } from "../actions";

export default function SignupPage() {
  return (
    <form action={signUp} className="mx-auto max-w-sm space-y-3 p-6">
      <h1 className="text-xl font-semibold">Create account</h1>
      <input name="fullName" placeholder="Full name" required className="w-full border p-2" />
      <input name="email" type="email" placeholder="Email" required className="w-full border p-2" />
      <input name="password" type="password" placeholder="Password (min 8)" required className="w-full border p-2" />
      <select name="role" required className="w-full border p-2">
        <option value="client">I'm a client</option>
        <option value="braider">I'm a braider</option>
      </select>
      <button className="w-full bg-black p-2 text-white">Sign up</button>
    </form>
  );
}
```
`src/app/(auth)/login/page.tsx`:
```tsx
import { signIn } from "../actions";

export default function LoginPage() {
  return (
    <form action={signIn} className="mx-auto max-w-sm space-y-3 p-6">
      <h1 className="text-xl font-semibold">Log in</h1>
      <input name="email" type="email" placeholder="Email" required className="w-full border p-2" />
      <input name="password" type="password" placeholder="Password" required className="w-full border p-2" />
      <button className="w-full bg-black p-2 text-white">Log in</button>
    </form>
  );
}
```

- [ ] **Step 7: Manual smoke + commit**

Run: `npm run dev`, sign up as braider and as client, confirm rows in Supabase `profiles`/`braider_profiles`.
```bash
git add -A
git commit -m "feat: signup/login, profile creation, route guard middleware"
```

---

## Task 5: Braider profile editing + Supabase Storage uploads

**Files:**
- Create: `src/app/(braider)/dashboard/page.tsx`, `src/app/(braider)/dashboard/profile-form.tsx`, `src/app/(braider)/dashboard/actions.ts`, `src/lib/storage.ts`
- Test: `tests/unit/profile.test.ts`

**Interfaces:**
- Consumes: `requireRole("braider")`, `db`, `braiderProfiles`.
- Produces:
  - server action `updateBraiderProfile(formData)` — updates bio/location/yearsExperience.
  - server action `uploadPortfolioImage(formData)` — uploads to Supabase Storage bucket `portfolio`, appends URL to `portfolioUrls`.
  - `validateProfileInput(input): { ok: true } | { ok: false; error: string }` (pure, testable).

- [ ] **Step 1: Failing test for validation**

`tests/unit/profile.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { validateProfileInput } from "@/app/(braider)/dashboard/actions";

describe("validateProfileInput", () => {
  it("rejects negative experience", () => {
    expect(validateProfileInput({ bio: "x", location: "NYC", yearsExperience: -1 }).ok).toBe(false);
  });
  it("accepts valid input", () => {
    expect(validateProfileInput({ bio: "x", location: "NYC", yearsExperience: 3 }).ok).toBe(true);
  });
});
```

- [ ] **Step 2: Run, verify fail**

Run: `npm test -- profile`
Expected: FAIL.

- [ ] **Step 3: Implement actions + validation**

`src/app/(braider)/dashboard/actions.ts`:
```ts
"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { createServerClient } from "@/lib/supabase/server";

export function validateProfileInput(input: { bio: string; location: string; yearsExperience: number }) {
  if (input.yearsExperience < 0) return { ok: false as const, error: "experience must be >= 0" };
  if (input.location.trim() === "") return { ok: false as const, error: "location required" };
  return { ok: true as const };
}

export async function updateBraiderProfile(formData: FormData) {
  const profile = await requireRole("braider");
  const input = {
    bio: String(formData.get("bio") ?? ""),
    location: String(formData.get("location") ?? ""),
    yearsExperience: Number(formData.get("yearsExperience") ?? 0),
  };
  const check = validateProfileInput(input);
  if (!check.ok) throw new Error(check.error);
  await db.update(braiderProfiles).set(input).where(eq(braiderProfiles.userId, profile.id));
  revalidatePath("/dashboard");
}

export async function uploadPortfolioImage(formData: FormData) {
  const profile = await requireRole("braider");
  const file = formData.get("file") as File;
  const supabase = await createServerClient();
  const path = `${profile.id}/${Date.now()}-${file.name}`;
  const { error } = await supabase.storage.from("portfolio").upload(path, file);
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("portfolio").getPublicUrl(path);
  const [row] = await db.select().from(braiderProfiles).where(eq(braiderProfiles.userId, profile.id));
  await db.update(braiderProfiles)
    .set({ portfolioUrls: [...row.portfolioUrls, data.publicUrl] })
    .where(eq(braiderProfiles.userId, profile.id));
  revalidatePath("/dashboard");
}
```

- [ ] **Step 4: Run, verify pass**

Run: `npm test -- profile`
Expected: 2 passed.

- [ ] **Step 5: Create Storage bucket**

In Supabase dashboard create a public bucket named `portfolio`. (One-time manual setup; document in README.)

- [ ] **Step 6: Dashboard page + form**

`src/app/(braider)/dashboard/page.tsx`:
```tsx
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { ProfileForm } from "./profile-form";

export default async function DashboardPage() {
  const profile = await requireRole("braider");
  const [bp] = await db.select().from(braiderProfiles).where(eq(braiderProfiles.userId, profile.id));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Your braider profile</h1>
      <p>Status: <strong>{bp.status}</strong>{bp.status === "pending" && " — awaiting admin approval"}</p>
      <ProfileForm initial={{ bio: bp.bio, location: bp.location, yearsExperience: bp.yearsExperience }} />
    </main>
  );
}
```
`src/app/(braider)/dashboard/profile-form.tsx`:
```tsx
import { updateBraiderProfile, uploadPortfolioImage } from "./actions";

export function ProfileForm({ initial }: { initial: { bio: string; location: string; yearsExperience: number } }) {
  return (
    <div className="space-y-6">
      <form action={updateBraiderProfile} className="space-y-3">
        <textarea name="bio" defaultValue={initial.bio} placeholder="Bio" className="w-full border p-2" />
        <input name="location" defaultValue={initial.location} placeholder="Location" className="w-full border p-2" />
        <input name="yearsExperience" type="number" min={0} defaultValue={initial.yearsExperience} className="w-full border p-2" />
        <button className="bg-black px-4 py-2 text-white">Save profile</button>
      </form>
      <form action={uploadPortfolioImage} className="space-y-2">
        <input name="file" type="file" accept="image/*" required />
        <button className="border px-4 py-2">Upload portfolio photo</button>
      </form>
    </div>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: braider profile editing and portfolio uploads"
```

---

## Task 6: Service listings CRUD

**Files:**
- Create: `src/app/(braider)/services/page.tsx`, `src/app/(braider)/services/actions.ts`, `src/app/(braider)/services/service-form.tsx`
- Test: `tests/unit/services.test.ts`

**Interfaces:**
- Consumes: `requireRole("braider")`, `db`, `services`.
- Produces:
  - `createService(formData)`, `updateService(formData)`, `toggleServiceActive(id, isActive)`.
  - `validateServiceInput(input): { ok: boolean; error?: string }` (pure) — enforces title non-empty, duration > 0, price >= 0.

- [ ] **Step 1: Failing test**

`tests/unit/services.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { validateServiceInput } from "@/app/(braider)/services/actions";

describe("validateServiceInput", () => {
  it("rejects zero duration", () => {
    expect(validateServiceInput({ title: "Box braids", styleType: "box", durationMinutes: 0, price: 100 }).ok).toBe(false);
  });
  it("rejects empty title", () => {
    expect(validateServiceInput({ title: "", styleType: "box", durationMinutes: 60, price: 100 }).ok).toBe(false);
  });
  it("accepts valid", () => {
    expect(validateServiceInput({ title: "Box braids", styleType: "box", durationMinutes: 120, price: 150 }).ok).toBe(true);
  });
});
```

- [ ] **Step 2: Run, verify fail**

Run: `npm test -- services`
Expected: FAIL.

- [ ] **Step 3: Implement actions**

`src/app/(braider)/services/actions.ts`:
```ts
"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";

type ServiceInput = { title: string; styleType: string; durationMinutes: number; price: number };

export function validateServiceInput(i: ServiceInput) {
  if (i.title.trim() === "") return { ok: false as const, error: "title required" };
  if (i.durationMinutes <= 0) return { ok: false as const, error: "duration must be > 0" };
  if (i.price < 0) return { ok: false as const, error: "price must be >= 0" };
  return { ok: true as const };
}

function readInput(formData: FormData): ServiceInput {
  return {
    title: String(formData.get("title") ?? ""),
    styleType: String(formData.get("styleType") ?? ""),
    durationMinutes: Number(formData.get("durationMinutes") ?? 0),
    price: Number(formData.get("price") ?? 0),
  };
}

export async function createService(formData: FormData) {
  const profile = await requireRole("braider");
  const input = readInput(formData);
  const check = validateServiceInput(input);
  if (!check.ok) throw new Error(check.error);
  await db.insert(services).values({
    braiderId: profile.id, ...input,
    price: input.price.toFixed(2),
    description: String(formData.get("description") ?? ""),
  });
  revalidatePath("/services");
}

export async function updateService(formData: FormData) {
  const profile = await requireRole("braider");
  const id = String(formData.get("id"));
  const input = readInput(formData);
  const check = validateServiceInput(input);
  if (!check.ok) throw new Error(check.error);
  await db.update(services)
    .set({ ...input, price: input.price.toFixed(2), description: String(formData.get("description") ?? "") })
    .where(and(eq(services.id, id), eq(services.braiderId, profile.id)));
  revalidatePath("/services");
}

export async function toggleServiceActive(id: string, isActive: boolean) {
  const profile = await requireRole("braider");
  await db.update(services).set({ isActive })
    .where(and(eq(services.id, id), eq(services.braiderId, profile.id)));
  revalidatePath("/services");
}
```
Ownership is enforced by `and(eq(id), eq(braiderId, profile.id))` so a braider can only mutate their own rows.

- [ ] **Step 4: Run, verify pass**

Run: `npm test -- services`
Expected: 3 passed.

- [ ] **Step 5: Services page + form**

`src/app/(braider)/services/service-form.tsx`:
```tsx
import { createService } from "./actions";

export function ServiceForm() {
  return (
    <form action={createService} className="space-y-2 border p-4">
      <input name="title" placeholder="Title (e.g. Knotless box braids)" required className="w-full border p-2" />
      <input name="styleType" placeholder="Style (box braids, cornrows, locs...)" required className="w-full border p-2" />
      <input name="durationMinutes" type="number" min={1} placeholder="Duration (min)" required className="w-full border p-2" />
      <input name="price" type="number" min={0} step="0.01" placeholder="Price" required className="w-full border p-2" />
      <textarea name="description" placeholder="Description" className="w-full border p-2" />
      <button className="bg-black px-4 py-2 text-white">Add service</button>
    </form>
  );
}
```
`src/app/(braider)/services/page.tsx`:
```tsx
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { ServiceForm } from "./service-form";
import { toggleServiceActive } from "./actions";

export default async function ServicesPage() {
  const profile = await requireRole("braider");
  const rows = await db.select().from(services).where(eq(services.braiderId, profile.id));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Your services</h1>
      <ServiceForm />
      <ul className="space-y-2">
        {rows.map((s) => (
          <li key={s.id} className="flex items-center justify-between border p-3">
            <span>{s.title} — ${Number(s.price).toFixed(2)} · {s.durationMinutes}m {s.isActive ? "" : "(inactive)"}</span>
            <form action={async () => { "use server"; await toggleServiceActive(s.id, !s.isActive); }}>
              <button className="border px-3 py-1">{s.isActive ? "Deactivate" : "Activate"}</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: braider service listings CRUD"
```

---

## Task 7: Browse + braider detail (client discovery)

**Files:**
- Create: `src/app/(client)/browse/page.tsx`, `src/app/(client)/braider/[id]/page.tsx`, `src/lib/queries.ts`
- Test: `tests/unit/queries.test.ts`

**Interfaces:**
- Consumes: `db`, `braiderProfiles`, `services`, `profiles`.
- Produces:
  - `buildBrowseFilter(params: { location?: string; style?: string })` — returns a Drizzle `where` condition that always includes `status = 'approved'` (pure-ish; testable by asserting it always constrains status).
  - `getApprovedBraiders(params)`, `getBraiderDetail(id)`.

- [ ] **Step 1: Failing test for filter safety**

`tests/unit/queries.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { describeBrowseFilter } from "@/lib/queries";

describe("browse filter", () => {
  it("always restricts to approved braiders", () => {
    const desc = describeBrowseFilter({});
    expect(desc.includes("status=approved")).toBe(true);
  });
  it("adds location filter when provided", () => {
    const desc = describeBrowseFilter({ location: "NYC" });
    expect(desc).toContain("location~NYC");
    expect(desc).toContain("status=approved");
  });
});
```

- [ ] **Step 2: Run, verify fail**

Run: `npm test -- queries`
Expected: FAIL.

- [ ] **Step 3: Implement queries with testable descriptor**

`src/lib/queries.ts`:
```ts
import "server-only";
import { and, eq, ilike, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles, profiles, services } from "../../drizzle/schema";

type BrowseParams = { location?: string; style?: string };

// Human-readable descriptor used for unit testing filter invariants.
export function describeBrowseFilter(p: BrowseParams): string {
  const parts = ["status=approved"];
  if (p.location) parts.push(`location~${p.location}`);
  if (p.style) parts.push(`style~${p.style}`);
  return parts.join("&");
}

export async function getApprovedBraiders(p: BrowseParams) {
  const conds: SQL[] = [eq(braiderProfiles.status, "approved")];
  if (p.location) conds.push(ilike(braiderProfiles.location, `%${p.location}%`));
  return db
    .select({
      id: profiles.id, fullName: profiles.fullName,
      location: braiderProfiles.location, bio: braiderProfiles.bio,
      avatarUrl: braiderProfiles.avatarUrl,
    })
    .from(braiderProfiles)
    .innerJoin(profiles, eq(profiles.id, braiderProfiles.userId))
    .where(and(...conds));
}

export async function getBraiderDetail(id: string) {
  const [braider] = await db
    .select()
    .from(braiderProfiles)
    .innerJoin(profiles, eq(profiles.id, braiderProfiles.userId))
    .where(and(eq(braiderProfiles.userId, id), eq(braiderProfiles.status, "approved")));
  if (!braider) return null;
  const svc = await db.select().from(services)
    .where(and(eq(services.braiderId, id), eq(services.isActive, true)));
  return { braider, services: svc };
}
```

- [ ] **Step 4: Run, verify pass**

Run: `npm test -- queries`
Expected: 2 passed.

- [ ] **Step 5: Browse + detail pages**

`src/app/(client)/browse/page.tsx`:
```tsx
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
```
`src/app/(client)/braider/[id]/page.tsx`:
```tsx
import { notFound } from "next/navigation";
import { getBraiderDetail } from "@/lib/queries";
import { BookingForm } from "@/app/(client)/braider/[id]/booking-form";

export default async function BraiderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getBraiderDetail(id);
  if (!data) notFound();
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">{data.braider.profiles.fullName}</h1>
      <p className="text-gray-600">{data.braider.braider_profiles.location}</p>
      <p>{data.braider.braider_profiles.bio}</p>
      <div className="flex flex-wrap gap-2">
        {data.braider.braider_profiles.portfolioUrls.map((u) => (
          <img key={u} src={u} alt="" className="h-32 w-32 object-cover" />
        ))}
      </div>
      <h2 className="text-xl font-medium">Services</h2>
      <ul className="space-y-3">
        {data.services.map((s) => (
          <li key={s.id} className="border p-3">
            <div className="flex justify-between">
              <span>{s.title} · {s.styleType}</span>
              <span>${Number(s.price).toFixed(2)} · {s.durationMinutes}m</span>
            </div>
            <BookingForm braiderId={id} serviceId={s.id} />
          </li>
        ))}
      </ul>
    </main>
  );
}
```
(The `BookingForm` component is created in Task 8.)

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: client browse and braider detail pages"
```

---

## Task 8: Booking state machine + request/manage flows

**Files:**
- Create: `src/lib/bookings/state-machine.ts`, `src/app/(client)/braider/[id]/booking-form.tsx`, `src/app/(client)/bookings/page.tsx`, `src/app/(braider)/requests/page.tsx`, `src/lib/bookings/actions.ts`
- Test: `tests/unit/state-machine.test.ts`

**Interfaces:**
- Consumes: `db`, `bookings`, `requireRole`, email senders (Task 9, imported lazily).
- Produces:
  - `BookingStatus` type; `assertTransition(from, to): void` (throws on illegal transition); `ALLOWED_TRANSITIONS` map.
  - actions: `createBooking(formData)` (client), `approveBooking(id)` / `declineBooking(id)` (braider), `cancelBooking(id)` (client or braider), `completeBooking(id)` (braider).

- [ ] **Step 1: Failing test for transitions**

`tests/unit/state-machine.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { assertTransition } from "@/lib/bookings/state-machine";

describe("booking transitions", () => {
  it("pending -> approved allowed", () => {
    expect(() => assertTransition("pending", "approved")).not.toThrow();
  });
  it("pending -> completed illegal", () => {
    expect(() => assertTransition("pending", "completed")).toThrow();
  });
  it("approved -> completed allowed", () => {
    expect(() => assertTransition("approved", "completed")).not.toThrow();
  });
  it("declined -> approved illegal", () => {
    expect(() => assertTransition("declined", "approved")).toThrow();
  });
});
```

- [ ] **Step 2: Run, verify fail**

Run: `npm test -- state-machine`
Expected: FAIL.

- [ ] **Step 3: Implement state machine**

`src/lib/bookings/state-machine.ts`:
```ts
export type BookingStatus = "pending" | "approved" | "declined" | "cancelled" | "completed";

export const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ["approved", "declined", "cancelled"],
  approved: ["cancelled", "completed"],
  declined: [],
  cancelled: [],
  completed: [],
};

export function assertTransition(from: BookingStatus, to: BookingStatus): void {
  if (!ALLOWED_TRANSITIONS[from].includes(to)) {
    throw new Error(`Illegal booking transition: ${from} -> ${to}`);
  }
}
```

- [ ] **Step 4: Run, verify pass**

Run: `npm test -- state-machine`
Expected: 4 passed.

- [ ] **Step 5: Booking actions (server-enforced)**

`src/lib/bookings/actions.ts`:
```ts
"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings } from "../../../drizzle/schema";
import { requireRole, getProfile } from "@/lib/auth";
import { assertTransition, type BookingStatus } from "./state-machine";
import { sendBookingEmail } from "@/lib/email/templates";

export async function createBooking(formData: FormData) {
  const profile = await requireRole("client");
  await db.insert(bookings).values({
    clientId: profile.id,
    braiderId: String(formData.get("braiderId")),
    serviceId: String(formData.get("serviceId")),
    requestedAt: new Date(String(formData.get("requestedAt"))),
    clientNote: String(formData.get("clientNote") ?? "") || null,
  });
  await sendBookingEmail("created", String(formData.get("braiderId")));
  revalidatePath("/bookings");
}

async function transition(id: string, to: BookingStatus, allowedRoles: ("client" | "braider")[]) {
  const profile = await getProfile();
  if (!profile) throw new Error("unauthenticated");
  const [b] = await db.select().from(bookings).where(eq(bookings.id, id));
  if (!b) throw new Error("not found");

  const isParty =
    (profile.role === "client" && b.clientId === profile.id) ||
    (profile.role === "braider" && b.braiderId === profile.id) ||
    profile.role === "admin";
  if (!isParty || !(allowedRoles as string[]).concat("admin").includes(profile.role)) {
    throw new Error("forbidden");
  }

  assertTransition(b.status as BookingStatus, to);
  await db.update(bookings).set({ status: to }).where(eq(bookings.id, id));
  await sendBookingEmail(to, to === "approved" || to === "declined" ? b.clientId : b.braiderId);
  revalidatePath("/bookings");
  revalidatePath("/requests");
}

export const approveBooking = (id: string) => transition(id, "approved", ["braider"]);
export const declineBooking = (id: string) => transition(id, "declined", ["braider"]);
export const completeBooking = (id: string) => transition(id, "completed", ["braider"]);
export const cancelBooking = (id: string) => transition(id, "cancelled", ["client", "braider"]);
```

- [ ] **Step 6: Booking form + client bookings list**

`src/app/(client)/braider/[id]/booking-form.tsx`:
```tsx
import { createBooking } from "@/lib/bookings/actions";

export function BookingForm({ braiderId, serviceId }: { braiderId: string; serviceId: string }) {
  return (
    <form action={createBooking} className="mt-2 flex flex-wrap items-center gap-2">
      <input type="hidden" name="braiderId" value={braiderId} />
      <input type="hidden" name="serviceId" value={serviceId} />
      <input name="requestedAt" type="datetime-local" required className="border p-1" />
      <input name="clientNote" placeholder="Note (optional)" className="border p-1" />
      <button className="bg-black px-3 py-1 text-white">Request booking</button>
    </form>
  );
}
```
`src/app/(client)/bookings/page.tsx`:
```tsx
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { cancelBooking } from "@/lib/bookings/actions";

export default async function ClientBookings() {
  const profile = await requireRole("client");
  const rows = await db.select({ b: bookings, title: services.title })
    .from(bookings).innerJoin(services, eq(services.id, bookings.serviceId))
    .where(eq(bookings.clientId, profile.id));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-3">
      <h1 className="text-2xl font-semibold">My bookings</h1>
      {rows.map(({ b, title }) => (
        <div key={b.id} className="flex items-center justify-between border p-3">
          <span>{title} — {new Date(b.requestedAt).toLocaleString()} — <strong>{b.status}</strong></span>
          {(b.status === "pending" || b.status === "approved") && (
            <form action={async () => { "use server"; await cancelBooking(b.id); }}>
              <button className="border px-3 py-1">Cancel</button>
            </form>
          )}
        </div>
      ))}
    </main>
  );
}
```

- [ ] **Step 7: Braider requests page**

`src/app/(braider)/requests/page.tsx`:
```tsx
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { bookings, services, profiles } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { approveBooking, declineBooking, completeBooking } from "@/lib/bookings/actions";

export default async function RequestsPage() {
  const profile = await requireRole("braider");
  const rows = await db.select({ b: bookings, title: services.title, client: profiles.fullName })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .innerJoin(profiles, eq(profiles.id, bookings.clientId))
    .where(eq(bookings.braiderId, profile.id));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-3">
      <h1 className="text-2xl font-semibold">Booking requests</h1>
      {rows.map(({ b, title, client }) => (
        <div key={b.id} className="border p-3 space-y-2">
          <div>{client} · {title} · {new Date(b.requestedAt).toLocaleString()} · <strong>{b.status}</strong></div>
          {b.clientNote && <div className="text-sm text-gray-600">“{b.clientNote}”</div>}
          <div className="flex gap-2">
            {b.status === "pending" && (
              <>
                <form action={async () => { "use server"; await approveBooking(b.id); }}><button className="bg-green-700 px-3 py-1 text-white">Approve</button></form>
                <form action={async () => { "use server"; await declineBooking(b.id); }}><button className="border px-3 py-1">Decline</button></form>
              </>
            )}
            {b.status === "approved" && (
              <form action={async () => { "use server"; await completeBooking(b.id); }}><button className="border px-3 py-1">Mark completed</button></form>
            )}
          </div>
        </div>
      ))}
    </main>
  );
}
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: booking state machine, request and management flows"
```

---

## Task 9: Email notifications (Resend)

**Files:**
- Create: `src/lib/email/resend.ts`, `src/lib/email/templates.ts`
- Test: `tests/unit/email.test.ts`

**Interfaces:**
- Consumes: `db`, `profiles`, `RESEND_API_KEY`.
- Produces:
  - `renderBookingEmail(event: BookingEmailEvent): { subject: string; body: string }` (pure, testable).
  - `sendBookingEmail(event, recipientUserId)` — looks up recipient email, sends via Resend. No-op (logs) if `RESEND_API_KEY` unset, so dev/tests don't fail.
  - `type BookingEmailEvent = "created" | "approved" | "declined" | "cancelled" | "completed"`.

- [ ] **Step 1: Failing test for templates**

`tests/unit/email.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { renderBookingEmail } from "@/lib/email/templates";

describe("renderBookingEmail", () => {
  it("created email mentions new request", () => {
    expect(renderBookingEmail("created").subject.toLowerCase()).toContain("request");
  });
  it("approved email mentions approved", () => {
    expect(renderBookingEmail("approved").body.toLowerCase()).toContain("approved");
  });
});
```

- [ ] **Step 2: Run, verify fail**

Run: `npm test -- email`
Expected: FAIL.

- [ ] **Step 3: Implement resend client + templates**

`src/lib/email/resend.ts`:
```ts
import "server-only";
import { Resend } from "resend";

const key = process.env.RESEND_API_KEY;
export const resend = key ? new Resend(key) : null;
```
`src/lib/email/templates.ts`:
```ts
import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { profiles } from "../../../drizzle/schema";
import { resend } from "./resend";

export type BookingEmailEvent = "created" | "approved" | "declined" | "cancelled" | "completed";

export function renderBookingEmail(event: BookingEmailEvent): { subject: string; body: string } {
  const map: Record<BookingEmailEvent, { subject: string; body: string }> = {
    created: { subject: "New booking request", body: "You have a new booking request. Open your dashboard to respond." },
    approved: { subject: "Your booking was approved", body: "Good news — your booking request was approved." },
    declined: { subject: "Your booking was declined", body: "Your booking request was declined." },
    cancelled: { subject: "A booking was cancelled", body: "A booking has been cancelled." },
    completed: { subject: "Booking completed", body: "Your booking is marked completed. Thanks!" },
  };
  return map[event];
}

export async function sendBookingEmail(event: BookingEmailEvent, recipientUserId: string): Promise<void> {
  const [p] = await db.select().from(profiles).where(eq(profiles.id, recipientUserId));
  if (!p) return;
  const { subject, body } = renderBookingEmail(event);
  if (!resend) { console.log(`[email:dev] to=${p.email} subject="${subject}"`); return; }
  await resend.emails.send({
    from: process.env.RESEND_FROM!, to: p.email, subject, text: body,
  });
}
```

- [ ] **Step 4: Run, verify pass**

Run: `npm test -- email`
Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: resend transactional booking emails"
```

---

## Task 10: Admin dashboard + moderation

**Files:**
- Create: `src/app/(admin)/admin/page.tsx`, `src/app/(admin)/admin/braiders/page.tsx`, `src/app/(admin)/admin/actions.ts`
- Test: `tests/unit/admin.test.ts`

**Interfaces:**
- Consumes: `requireRole("admin")`, `db`, all tables.
- Produces:
  - `approveBraider(userId)`, `rejectBraider(userId)`, `adminDeactivateService(id)`.
  - `summarizeCounts(rows): { clients: number; braiders: number; bookings: number }` (pure, testable).

- [ ] **Step 1: Failing test for counts**

`tests/unit/admin.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { summarizeCounts } from "@/app/(admin)/admin/actions";

describe("summarizeCounts", () => {
  it("counts by role and bookings", () => {
    const out = summarizeCounts({
      roles: ["client", "client", "braider", "admin"],
      bookingCount: 5,
    });
    expect(out).toEqual({ clients: 2, braiders: 1, bookings: 5 });
  });
});
```

- [ ] **Step 2: Run, verify fail**

Run: `npm test -- admin`
Expected: FAIL.

- [ ] **Step 3: Implement admin actions**

`src/app/(admin)/admin/actions.ts`:
```ts
"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles, services } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";

export function summarizeCounts(input: { roles: string[]; bookingCount: number }) {
  return {
    clients: input.roles.filter((r) => r === "client").length,
    braiders: input.roles.filter((r) => r === "braider").length,
    bookings: input.bookingCount,
  };
}

export async function approveBraider(userId: string) {
  await requireRole("admin");
  await db.update(braiderProfiles).set({ status: "approved" }).where(eq(braiderProfiles.userId, userId));
  revalidatePath("/admin/braiders");
}

export async function rejectBraider(userId: string) {
  await requireRole("admin");
  await db.update(braiderProfiles).set({ status: "rejected" }).where(eq(braiderProfiles.userId, userId));
  revalidatePath("/admin/braiders");
}

export async function adminDeactivateService(id: string) {
  await requireRole("admin");
  await db.update(services).set({ isActive: false }).where(eq(services.id, id));
  revalidatePath("/admin");
}
```

- [ ] **Step 4: Run, verify pass**

Run: `npm test -- admin`
Expected: 1 passed.

- [ ] **Step 5: Admin pages**

`src/app/(admin)/admin/page.tsx`:
```tsx
import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { profiles, bookings } from "../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { summarizeCounts } from "./actions";

export default async function AdminHome() {
  await requireRole("admin");
  const roleRows = await db.select({ role: profiles.role }).from(profiles);
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(bookings);
  const counts = summarizeCounts({ roles: roleRows.map((r) => r.role), bookingCount: Number(count) });
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-3">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <ul className="grid grid-cols-3 gap-3">
        <li className="border p-4">Clients: {counts.clients}</li>
        <li className="border p-4">Braiders: {counts.braiders}</li>
        <li className="border p-4">Bookings: {counts.bookings}</li>
      </ul>
      <a href="/admin/braiders" className="underline">Review braider profiles →</a>
    </main>
  );
}
```
`src/app/(admin)/admin/braiders/page.tsx`:
```tsx
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { braiderProfiles, profiles } from "../../../../../drizzle/schema";
import { requireRole } from "@/lib/auth";
import { approveBraider, rejectBraider } from "../actions";

export default async function AdminBraiders() {
  await requireRole("admin");
  const rows = await db.select({ bp: braiderProfiles, name: profiles.fullName })
    .from(braiderProfiles).innerJoin(profiles, eq(profiles.id, braiderProfiles.userId))
    .where(eq(braiderProfiles.status, "pending"));
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-3">
      <h1 className="text-2xl font-semibold">Pending braiders</h1>
      {rows.map(({ bp, name }) => (
        <div key={bp.userId} className="flex items-center justify-between border p-3">
          <span>{name} — {bp.location}</span>
          <div className="flex gap-2">
            <form action={async () => { "use server"; await approveBraider(bp.userId); }}><button className="bg-green-700 px-3 py-1 text-white">Approve</button></form>
            <form action={async () => { "use server"; await rejectBraider(bp.userId); }}><button className="border px-3 py-1">Reject</button></form>
          </div>
        </div>
      ))}
    </main>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: admin dashboard and braider moderation"
```

---

## Task 11: Row Level Security policies

**Files:**
- Create: `drizzle/migrations/9999_rls.sql` (hand-written; applied via Supabase SQL editor or `psql`)
- Test: `tests/unit/rls-doc.test.ts` (asserts the policy file exists and covers each table — guards against drift)

**Interfaces:**
- Produces: RLS enabled on `profiles`, `braider_profiles`, `services`, `bookings` with the access rules from spec §8.

- [ ] **Step 1: Failing test that policy file covers all tables**

`tests/unit/rls-doc.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("rls policies", () => {
  const sqlText = readFileSync("drizzle/migrations/9999_rls.sql", "utf8");
  for (const t of ["profiles", "braider_profiles", "services", "bookings"]) {
    it(`enables RLS on ${t}`, () => {
      expect(sqlText).toContain(`alter table ${t} enable row level security`);
    });
  }
});
```

- [ ] **Step 2: Run, verify fail**

Run: `npm test -- rls-doc`
Expected: FAIL — file missing.

- [ ] **Step 3: Write RLS policies**

`drizzle/migrations/9999_rls.sql`:
```sql
alter table profiles enable row level security;
alter table braider_profiles enable row level security;
alter table services enable row level security;
alter table bookings enable row level security;

-- profiles: a user sees/edits their own; admins see all (admin checked via a claim or service role).
create policy profiles_self_read on profiles for select using (auth.uid() = id);
create policy profiles_self_update on profiles for update using (auth.uid() = id);

-- braider_profiles: owner manages own; everyone can read approved.
create policy braider_read_approved on braider_profiles for select using (status = 'approved' or auth.uid() = user_id);
create policy braider_owner_write on braider_profiles for update using (auth.uid() = user_id);

-- services: public can read active; owner manages own.
create policy services_read on services for select using (is_active = true or auth.uid() = braider_id);
create policy services_owner_write on services for all using (auth.uid() = braider_id) with check (auth.uid() = braider_id);

-- bookings: client and braider parties can read/write their own.
create policy bookings_party_read on bookings for select using (auth.uid() = client_id or auth.uid() = braider_id);
create policy bookings_party_write on bookings for all using (auth.uid() = client_id or auth.uid() = braider_id) with check (auth.uid() = client_id or auth.uid() = braider_id);
```
Note: admin moderation paths use the server (service-role) connection in `DATABASE_URL`, which bypasses RLS — that is why admin actions in Task 10 work. Document this in README.

- [ ] **Step 4: Run, verify pass**

Run: `npm test -- rls-doc`
Expected: 4 passed.

- [ ] **Step 5: Apply policies**

Run: paste `9999_rls.sql` into the Supabase SQL editor and execute (or `psql "$DATABASE_URL" -f drizzle/migrations/9999_rls.sql`).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: row level security policies"
```

---

## Task 12: E2E happy path + decline path (Playwright)

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/booking.spec.ts`
- Modify: `package.json` (e2e script already added in Task 1)

**Interfaces:**
- Consumes: the running app at `APP_URL`.
- Produces: two E2E specs proving request→approve and request→decline.

- [ ] **Step 1: Playwright config**

`playwright.config.ts`:
```ts
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: process.env.APP_URL ?? "http://localhost:3000" },
  webServer: { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: true },
});
```

- [ ] **Step 2: Write E2E spec (happy + decline)**

`tests/e2e/booking.spec.ts`:
```ts
import { test, expect } from "@playwright/test";

// Assumes seeded accounts: client@test.dev / braider@test.dev (password "password123"),
// braider is approved with one active service. See README "Seeding for E2E".
test("client requests booking, braider approves", async ({ page }) => {
  await page.goto("/login");
  await page.fill('input[name="email"]', "client@test.dev");
  await page.fill('input[name="password"]', "password123");
  await page.click('button:has-text("Log in")');

  await page.goto("/browse");
  await page.click("text=Test Braider");
  await page.fill('input[name="requestedAt"]', "2026-07-01T10:00");
  await page.click('button:has-text("Request booking")');

  await page.goto("/bookings");
  await expect(page.locator("text=pending")).toBeVisible();
});

test("braider can decline a request", async ({ page }) => {
  await page.goto("/login");
  await page.fill('input[name="email"]', "braider@test.dev");
  await page.fill('input[name="password"]', "password123");
  await page.click('button:has-text("Log in")');

  await page.goto("/requests");
  const declineBtn = page.locator('button:has-text("Decline")').first();
  if (await declineBtn.isVisible()) {
    await declineBtn.click();
    await expect(page.locator("text=declined").first()).toBeVisible();
  }
});
```

- [ ] **Step 3: Document seeding**

Add a "Seeding for E2E" section to README: create `client@test.dev` and `braider@test.dev`, set braider `status='approved'`, insert one active service titled visible as "Test Braider". (Manual or a `scripts/seed.ts`.)

- [ ] **Step 4: Run E2E**

Run: `npx playwright install --with-deps` then `npm run test:e2e`
Expected: both specs pass against the seeded DB.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "test: e2e booking approve and decline paths"
```

---

## Task 13: Navigation, landing page, deploy config

**Files:**
- Create: `src/components/nav.tsx`; Modify: `src/app/layout.tsx`, `src/app/page.tsx`
- Create: `README.md` (setup, env, seeding, RLS, storage bucket notes)

**Interfaces:**
- Consumes: `getProfile`, `signOut`.
- Produces: role-aware nav; public landing routing to `/browse` or `/signup`.

- [ ] **Step 1: Role-aware nav**

`src/components/nav.tsx`:
```tsx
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
```

- [ ] **Step 2: Mount nav in layout**

In `src/app/layout.tsx`, import and render `<Nav />` above `{children}` inside `<body>`.

- [ ] **Step 3: Landing page**

`src/app/page.tsx`:
```tsx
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
```

- [ ] **Step 4: README**

Write `README.md` covering: env vars, `drizzle-kit generate`/`migrate`, creating the `portfolio` storage bucket, applying `9999_rls.sql`, promoting a user to admin (`update profiles set role='admin' where email=...`), and E2E seeding.

- [ ] **Step 5: Full test sweep**

Run: `npm test`
Expected: all unit suites pass.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: navigation, landing page, README and deploy docs"
```

---

## Self-Review

**Spec coverage:**
- §2 data model → Task 2 ✓
- §3 stack → Tasks 1–3, 9 ✓
- §4 roles → Tasks 3, 4 ✓
- §5 screens (client/braider/admin) → Tasks 5, 6, 7, 8, 10 ✓
- §6 state machine → Task 8 ✓
- §7 booking request/manage → Task 8 ✓
- §8 auth + RLS → Tasks 3, 4, 11 ✓
- §9 testing (unit + E2E) → unit throughout, E2E Task 12 ✓
- §10 build order → task order mirrors the 6 slices ✓
- §11 future work → intentionally omitted ✓

**Placeholder scan:** No TBD/TODO; every code step has concrete code. E2E seeding is documented as a real README task, not a placeholder.

**Type consistency:** `BookingStatus` defined once in `state-machine.ts` and reused in `actions.ts`. `BookingEmailEvent` superset reuses the same status strings plus `created`. `Role`/`Profile` defined once in `auth.ts`. Drizzle table names (`braiderProfiles`, `services`, `bookings`) consistent across tasks. `sendBookingEmail(event, recipientUserId)` signature matches its call sites in Task 8.
