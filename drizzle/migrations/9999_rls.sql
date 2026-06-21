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
