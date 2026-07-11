-- Closet schema. Paste into the Supabase SQL editor when you move off local-first.
create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('top','bottom','outerwear','shoes','accessory')),
  color text,
  formality text default 'casual' check (formality in ('casual','smart','formal')),
  season text default 'all season' check (season in ('all season','spring','summer','autumn','winter')),
  status text not null default 'clean' check (status in ('clean','dirty')),
  wear_count int not null default 0,
  last_worn date,
  photo_url text,
  created_at timestamptz default now()
);

create table if not exists outfits (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo_url text,
  wear_count int not null default 0,
  last_worn date,
  created_at timestamptz default now()
);

create table if not exists outfit_items (
  outfit_id uuid references outfits(id) on delete cascade,
  item_id uuid references items(id) on delete cascade,
  primary key (outfit_id, item_id)
);

-- "Wore it today": bump the outfit + all linked items and mark them dirty.
create or replace function wear_outfit(p_outfit uuid) returns void as $$
begin
  update outfits set wear_count = wear_count + 1, last_worn = current_date where id = p_outfit;
  update items set wear_count = wear_count + 1, last_worn = current_date, status = 'dirty'
  where id in (select item_id from outfit_items where outfit_id = p_outfit);
end;
$$ language plpgsql;
