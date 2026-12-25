create table if not exists public.site_themes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 40),
  page_color text not null check (page_color ~ '^#[[:xdigit:]]{6}$'),
  surface_color text not null check (surface_color ~ '^#[[:xdigit:]]{6}$'),
  accent_color text not null check (accent_color ~ '^#[[:xdigit:]]{6}$'),
  highlight_color text not null check (highlight_color ~ '^#[[:xdigit:]]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.site_settings
  add column if not exists active_custom_theme_id uuid
    references public.site_themes(id) on delete set null;

alter table public.site_themes enable row level security;

drop policy if exists "Published custom website themes are readable"
  on public.site_themes;
create policy "Published custom website themes are readable"
  on public.site_themes
  for select
  to anon, authenticated
  using (true);

drop policy if exists "FILOX admin can manage custom website themes"
  on public.site_themes;
create policy "FILOX admin can manage custom website themes"
  on public.site_themes
  for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'filoxgermaninox@gmail.com');

grant select on table public.site_themes to anon, authenticated;
grant insert, update, delete on table public.site_themes to authenticated;

notify pgrst, 'reload schema';
