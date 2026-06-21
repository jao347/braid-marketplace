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
