# Braids — Braider Marketplace MVP

Next.js 16 (App Router) + Supabase (Postgres/Auth/Storage) + Drizzle + Resend.
Clients discover approved braiders, browse services, and send booking requests
that braiders approve or decline. An admin moderates braider profiles.

## Setup

1. Install deps:
   ```bash
   npm install
   ```
2. Copy env and fill it in (values from your Supabase project + Resend):
   ```bash
   cp .env.local.example .env.local
   ```
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase API settings.
   - `DATABASE_URL` — Supabase Postgres connection string (used by Drizzle, **server-side**,
     bypasses RLS — keep secret). Use the connection-pooler URL for serverless.
   - `SUPABASE_SERVICE_ROLE_KEY` — server-only, never exposed to the client.
   - `RESEND_API_KEY`, `RESEND_FROM` — transactional email. If unset, emails are logged to the
     console instead of sent (dev-friendly, tests don't fail).
   - `APP_URL` — base URL for Playwright E2E.
3. Run:
   ```bash
   npm run dev
   ```

## Database

Schema lives in `drizzle/schema.ts`. Generate migrations after editing it:
```bash
npx drizzle-kit generate
```
Apply them to your project (Supabase SQL editor, `psql "$DATABASE_URL" -f <file>`, or the
Supabase MCP). The initial schema and `drizzle/migrations/9999_rls.sql` (Row Level Security)
have already been applied to the connected project.

### Row Level Security

`9999_rls.sql` enables RLS on all four tables. Note: admin moderation and all server actions
use the service-role `DATABASE_URL` connection, which **bypasses RLS** — that is why admin
actions work. RLS protects any direct client/anon access. Ownership/role is *also* re-checked
in every server action, so RLS is defense-in-depth, not the only guard.

## Storage

A public bucket named `portfolio` holds braider portfolio photos. It has already been created
in the connected project. To recreate elsewhere: Supabase dashboard → Storage → new **public**
bucket `portfolio`, or:
```sql
insert into storage.buckets (id, name, public) values ('portfolio', 'portfolio', true);
```

## Roles

`client` and `braider` are chosen at signup. `admin` is set manually:
```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

## Tests

```bash
npm test          # vitest unit tests
npm run test:e2e  # playwright (needs a running app + seeded data)
```

### Seeding for E2E

The Playwright specs (`tests/e2e/booking.spec.ts`) assume:
- `client@test.dev` / `braider@test.dev`, password `password123` (create via the signup page).
- The braider profile set to `status='approved'` and showing as **"Test Braider"** (full name),
  with one active service.

Quick manual seed after signing both users up:
```sql
update profiles set full_name = 'Test Braider' where email = 'braider@test.dev';
update braider_profiles set status = 'approved'
  where user_id = (select id from profiles where email = 'braider@test.dev');
```
Then add a service from the braider's `/services` page.

## Deploy

Deploy on Vercel. Set every env var from `.env.local.example` in the Vercel project settings.
Secrets (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) are server-side only —
do not prefix them with `NEXT_PUBLIC_`.
