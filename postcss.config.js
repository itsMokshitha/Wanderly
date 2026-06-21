/*
# Add trips and trip_items tables for the Trip Planner

## Purpose
The trip planner lets a logged-in user bundle flight + hotel + activities for a
chosen destination into a single "trip" record, with a start date, end date,
number of travelers, and a total price. Each trip has one or more trip_items
(flight, hotel, restaurant, activity) selected from the existing listings.

## New Tables

### trips
- `id` (uuid, primary key)
- `user_id` (uuid, not null, defaults to the authenticated user, cascades on user delete)
- `destination_key` (text, not null) — matches destinations.ts key (e.g. "paris")
- `trip_name` (text, not null)
- `start_date` (date)
- `end_date` (date)
- `travelers` (integer, not null, default 1)
- `total_price` (numeric, not null, default 0)
- `currency` (text, default 'USD')
- `status` (text, default 'confirmed')
- `notes` (text)
- `created_at` (timestamptz, default now())

### trip_items
- `id` (uuid, primary key)
- `trip_id` (uuid, not null, references trips, cascades on trip delete)
- `user_id` (uuid, not null, defaults to the authenticated user)
- `item_type` (text, not null — 'flight' | 'hotel' | 'restaurant' | 'activity')
- `title` (text, not null)
- `item_details` (jsonb, default '{}') — description, tags, location, etc.
- `unit_price` (numeric, not null, default 0)
- `quantity` (integer, not null, default 1) — e.g. number of nights (hotel) or travelers (flight/activity)
- `total_price` (numeric, not null, default 0) — unit_price * quantity
- `image_index` (integer, default 0)
- `created_at` (timestamptz, default now())

## Security
- RLS enabled on both tables.
- Owner-scoped CRUD via `auth.uid() = user_id` — each user only sees/manages
  their own trips and trip_items.
- `user_id` defaults to `auth.uid()` so client inserts that omit `user_id`
  still satisfy the WITH CHECK policy.
- trip_items SELECT/INSERT/UPDATE/DELETE are owner-scoped directly on the
  user_id column (denormalized for simpler policies).
*/

CREATE TABLE IF NOT EXISTS trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  destination_key TEXT NOT NULL,
  trip_name TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  travelers INTEGER NOT NULL DEFAULT 1,
  total_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'confirmed',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_trips" ON trips;
CREATE POLICY "select_own_trips" ON trips FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_trips" ON trips;
CREATE POLICY "insert_own_trips" ON trips FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_trips" ON trips;
CREATE POLICY "update_own_trips" ON trips FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_trips" ON trips;
CREATE POLICY "delete_own_trips" ON trips FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS trip_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('flight','hotel','restaurant','activity')),
  title TEXT NOT NULL,
  item_details JSONB NOT NULL DEFAULT '{}',
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  quantity INTEGER NOT NULL DEFAULT 1,
  total_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  image_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE trip_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_trip_items" ON trip_items;
CREATE POLICY "select_own_trip_items" ON trip_items FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_trip_items" ON trip_items;
CREATE POLICY "insert_own_trip_items" ON trip_items FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_trip_items" ON trip_items;
CREATE POLICY "update_own_trip_items" ON trip_items FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_trip_items" ON trip_items;
CREATE POLICY "delete_own_trip_items" ON trip_items FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id);
CREATE INDEX IF NOT EXISTS idx_trip_items_trip_id ON trip_items(trip_id);
CREATE INDEX IF NOT EXISTS idx_trip_items_user_id ON trip_items(user_id);
