-- Closet schema. Paste into the Supabase SQL editor when you move off local-first.
create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('top','bottom','outerwear','shoes','accessory')),
  -- Tags are multi-select. Empty season array means "all season".
  formality text[] not null default '{}',
  season text[] not null default '{}',
  status text not null default 'clean' check (status in ('clean','laundry')),
  photo_url text,
  color text,
  description text,
  image_prompt text,
  created_at timestamptz default now()
);

create table if not exists outfits (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo_url text,
  created_at timestamptz default now()
);

create table if not exists outfit_items (
  outfit_id uuid references outfits(id) on delete cascade,
  item_id uuid references items(id) on delete cascade,
  primary key (outfit_id, item_id)
);
