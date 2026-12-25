create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  color_scheme text not null default 'default'
    check (color_scheme in ('default', 'blue-white', 'forest', 'burgundy')),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, color_scheme)
values ('default', 'default')
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

drop policy if exists "Published website appearance is readable"
  on public.site_settings;
create policy "Published website appearance is readable"
  on public.site_settings
  for select
  to anon, authenticated
  using (id = 'default');

drop policy if exists "FILOX admin can manage website appearance"
  on public.site_settings;
create policy "FILOX admin can manage website appearance"
  on public.site_settings
  for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com');

grant select on table public.site_settings to anon, authenticated;
grant insert, update, delete on table public.site_settings to authenticated;

notify pgrst, 'reload schema';
