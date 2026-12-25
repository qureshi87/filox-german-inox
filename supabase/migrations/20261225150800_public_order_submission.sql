alter table public.orders enable row level security;

grant insert on table public.orders to anon, authenticated;

drop policy if exists "Public can submit website orders" on public.orders;
create policy "Public can submit website orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (true);

alter table public.orders
  add column if not exists customer_email text,
  add column if not exists customer_phone text,
  add column if not exists customer_city text,
  add column if not exists customer_note text,
  add column if not exists product_name text,
  add column if not exists product_sku text,
  add column if not exists quantity integer,
  add column if not exists unit_price numeric,
  add column if not exists updated_at timestamptz;

alter table public.payments
  add column if not exists paid_at timestamptz,
  add column if not exists receipt_url text,
  add column if not exists payment_link_url text,
  add column if not exists updated_at timestamptz;

create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_order_no on public.orders(order_no);
create index if not exists idx_payments_order_id on public.payments(order_id);

drop policy if exists "Filox admin can manage orders" on public.orders;
create policy "Filox admin can manage orders"
  on public.orders
  for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com');

drop policy if exists "Filox admin can manage payments" on public.payments;
create policy "Filox admin can manage payments"
  on public.payments
  for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com');

grant select, update on table public.orders to authenticated;
grant select, insert, update on table public.payments to authenticated;

notify pgrst, 'reload schema';
