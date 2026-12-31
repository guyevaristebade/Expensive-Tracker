-- Expensive Tracker : schéma complet, sans effet destructeur.
-- Fonctionne sur une base vide comme sur la base existante (rooms, items).

create table if not exists public.rooms (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    description text,
    color text,
    owner_id uuid not null default auth.uid(),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.items (
    id uuid primary key default gen_random_uuid(),
    room_id uuid not null references public.rooms (id) on delete cascade,
    name text not null,
    description text,
    price double precision,
    purchase_date date,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Nouveau : utilisations (null = non suivi) et garantie en mois.
alter table public.items add column if not exists uses integer check (uses >= 0);
alter table public.items add column if not exists warranty_months integer check (warranty_months > 0);

-- Une ancienne colonne items.owner_id se remplit toute seule.
do $$
begin
    if exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = 'items' and column_name = 'owner_id'
    ) then
        alter table public.items alter column owner_id set default auth.uid();
    end if;
end $$;

-- Nouveau : les envies qui attendent sur le palier.
create table if not exists public.wishes (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null default auth.uid(),
    room_id uuid references public.rooms (id) on delete set null,
    name text not null,
    price double precision not null check (price >= 0),
    created_on date not null default current_date,
    decide_on date not null,
    status text not null default 'waiting' check (status in ('waiting', 'bought', 'dropped')),
    created_at timestamptz not null default now()
);

create index if not exists items_room_id_idx on public.items (room_id);
create index if not exists rooms_owner_id_idx on public.rooms (owner_id);
create index if not exists wishes_owner_id_idx on public.wishes (owner_id);

grant select, insert, update, delete on public.rooms, public.items, public.wishes to authenticated;

-- Chacun ne voit et ne modifie que sa maison.
alter table public.rooms enable row level security;
alter table public.items enable row level security;
alter table public.wishes enable row level security;

drop policy if exists maison_rooms on public.rooms;
create policy maison_rooms on public.rooms for all to authenticated
    using ((select auth.uid())::text = owner_id::text)
    with check ((select auth.uid())::text = owner_id::text);

drop policy if exists maison_items on public.items;
create policy maison_items on public.items for all to authenticated
    using (exists (
        select 1 from public.rooms r
        where r.id = room_id and r.owner_id::text = (select auth.uid())::text
    ))
    with check (exists (
        select 1 from public.rooms r
        where r.id = room_id and r.owner_id::text = (select auth.uid())::text
    ));

drop policy if exists maison_wishes on public.wishes;
create policy maison_wishes on public.wishes for all to authenticated
    using ((select auth.uid()) = owner_id)
    with check (
        (select auth.uid()) = owner_id
        and (room_id is null or exists (
            select 1 from public.rooms r
            where r.id = room_id and r.owner_id::text = (select auth.uid())::text
        ))
    );
