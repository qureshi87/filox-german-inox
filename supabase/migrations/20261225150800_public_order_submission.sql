alter table public.orders enable row level security;

grant insert on table public.orders to anon, authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'orders'
      and policyname = 'Public can submit website orders'
  ) then
    create policy "Public can submit website orders"
      on public.orders
      for insert
      to anon, authenticated
      with check (true);
  end;
end;
$$;
