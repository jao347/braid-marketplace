# Braider Marketplace MVP — Design

**Date:** 2026-06-21
**Status:** Approved (design phase)

## 1. Summary

An MVP marketplace connecting clients with braiders. Clients discover braiders,
browse their service listings, and send booking requests. Braiders manage their
profile, services, and incoming requests. An admin approves braider profiles and
oversees the platform.

No payments flow through the platform in the MVP — clients pay braiders directly,
off-platform.

## 2. Locked Decisions

- **Payments:** None in MVP. Client pays braider offline (cash / their own method).
- **Booking model:** Request → braider approves or declines. No live availability
  calendar. Braiders manage their own schedule manually.
- **Notifications:** Transactional email (Resend) on booking events, plus in-app
  status shown in dashboards.
- **Search:** Plain text match on location + style filter. No maps/geo in MVP.
- **Reviews/ratings:** Cut from MVP (YAGNI). Listed as future work.

## 3. Tech Stack

- **Next.js 15 (App Router)** deployed on Vercel. Single app serving client,
  braider, and admin surfaces, gated by role.
- **Supabase** — Postgres database + Auth + Storage (profile and portfolio
  photos) in one service. Reduces moving parts for the MVP.
- **Drizzle ORM** over Postgres (typed, lightweight migrations).
- **Tailwind CSS + shadcn/ui** for UI.
- **Resend** for transactional email.

## 4. Roles

Three roles: `client`, `braider`, `admin`.

- Role is chosen at signup (client vs braider).
- Admin is assigned manually in the database (no self-signup as admin).

## 5. Data Model

### profiles
Base record for every authenticated user.
- `id` (uuid, = Supabase auth user id, PK)
- `role` (enum: client | braider | admin)
- `full_name` (text)
- `email` (text)
- `phone` (text, nullable)
- `created_at` (timestamptz)

### braider_profiles
- `user_id` (uuid, FK → profiles.id, PK)
- `bio` (text)
- `location` (text)
- `years_experience` (int)
- `avatar_url` (text, nullable)
- `portfolio_urls` (text[])
- `status` (enum: pending | approved | rejected, default pending)
- `created_at` (timestamptz)

### services
- `id` (uuid, PK)
- `braider_id` (uuid, FK → profiles.id)
- `title` (text)
- `style_type` (text — e.g. box braids, cornrows, locs)
- `duration_minutes` (int)
- `price` (numeric)
- `description` (text)
- `is_active` (bool, default true)
- `created_at` (timestamptz)

### bookings
- `id` (uuid, PK)
- `client_id` (uuid, FK → profiles.id)
- `braider_id` (uuid, FK → profiles.id)
- `service_id` (uuid, FK → services.id)
- `requested_at` (timestamptz — datetime the client wants the appointment)
- `status` (enum: pending | approved | declined | cancelled | completed,
  default pending)
- `client_note` (text, nullable)
- `created_at` (timestamptz)

## 6. Booking State Machine

- `pending` → `approved` (braider accepts)
- `pending` → `declined` (braider rejects)
- `pending` → `cancelled` (client cancels before braider acts)
- `approved` → `cancelled` (either party cancels)
- `approved` → `completed` (appointment happened)

Each transition that affects the other party triggers a transactional email and
updates in-app status.

## 7. Screens

### Client
- Browse / search braiders (filter by location text + style type) — only
  `approved` braiders are visible.
- Braider detail: bio, portfolio photos, service listings.
- Request booking: pick a service, choose datetime, add optional note.
- My bookings: list with status; cancel a pending/approved booking.

### Braider
- Onboarding: fill profile → status set to `pending` (hidden from browse until
  approved).
- Manage services: create / edit / activate / deactivate listings.
- Incoming requests: approve or decline pending bookings.
- My schedule: list of approved/upcoming bookings.

### Admin Dashboard
- Approve / reject braider profiles.
- List and search users.
- View all bookings.
- Deactivate listings.
- Basic platform counts (users, braiders, bookings).

## 8. Auth & Access Control

- Supabase Auth, email + password.
- Next.js middleware guards routes by role.
- Postgres Row Level Security:
  - Clients read/write only their own bookings.
  - Braiders read/write only their own profile, services, and bookings.
  - Admin has full read plus moderation writes.

## 9. Testing

- Unit: Drizzle query helpers and the booking state-machine transitions.
- Integration: auth and role-guard enforcement.
- E2E (Playwright): booking happy path (request → approve) and decline path.

## 10. Build Order (vertical slices)

1. Auth + roles + profiles.
2. Braider profile + admin approval flow.
3. Service listings (CRUD).
4. Browse / search approved braiders.
5. Booking request + management (state machine).
6. Email notifications + admin dashboard.

## 11. Future Work (out of MVP scope)

- Reviews and ratings.
- On-platform payments / deposits (Stripe Connect).
- Real availability calendar and instant booking.
- SMS notifications.
- Map / geo search.
