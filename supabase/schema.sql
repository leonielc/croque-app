-- Run this in the Supabase SQL editor:
-- https://app.supabase.com → your project → SQL Editor → New query

drop table if exists orders;

create table orders (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  table_num  integer     not null,
  quantity   integer     not null default 1 check (quantity > 0),
  status     text        not null default 'pending'
             check (status in ('pending', 'preparing', 'delivered')),
  archived   boolean     not null default false,
  created_at timestamptz not null default now()
);

-- Index for fast dashboard queries
create index if not exists orders_created_at_idx on orders (created_at desc);
create index if not exists orders_status_idx     on orders (status);

-- Row Level Security: anyone can INSERT (clients), only authenticated can SELECT/UPDATE
alter table orders enable row level security;

-- Allow clients to insert orders (no login needed)
create policy "Anyone can place orders"
  on orders for insert
  with check (true);

-- Allow anyone to read & update (your admin is protected by the app-level password)
-- For production you'd tighten this to Supabase Auth roles
create policy "Anyone can read orders"
  on orders for select
  using (true);

create policy "Anyone can update orders"
  on orders for update
  using (true);

create policy "Anyone can delete orders"
  on orders for delete
  using (true);
  
-- Enable realtime (also do this in the Supabase dashboard: Database → Replication)
alter table orders replica identity full;

-- Done! Now go to Supabase Dashboard → Database → Replication
-- and toggle ON the "orders" table.
