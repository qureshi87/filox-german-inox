create table if not exists public.business_settings (
  id text primary key default 'default' check (id = 'default'),
  business_name text not null default 'FILOX German Inox',
  bank_name text not null default '',
  account_name text not null default '',
  account_number text not null default '',
  clabe text not null default '',
  iban text not null default '',
  swift_bic text not null default '',
  bank_address text not null default '',
  payment_instructions text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists product_id uuid,
  add column if not exists phone text,
  add column if not exists city text,
  add column if not exists note text,
  add column if not exists product_name text,
  add column if not exists product_sku text,
  add column if not exists quantity integer,
  add column if not exists unit_price numeric,
  add column if not exists updated_at timestamptz;

alter table public.business_settings enable row level security;

drop policy if exists "Filox admin can manage business settings"
  on public.business_settings;
create policy "Filox admin can manage business settings"
  on public.business_settings
  for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com');

grant select, insert, update, delete
  on table public.business_settings to authenticated;
grant delete on table public.orders to authenticated;

notify pgrst, 'reload schema';
