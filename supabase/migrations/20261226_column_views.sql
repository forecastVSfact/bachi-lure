-- コラムの閲覧数。トップページの「よく読まれているコラム」に使う。
create table if not exists public.column_views (
  column_id text primary key,
  views bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.column_views enable row level security;

drop policy if exists "column_views read" on public.column_views;
create policy "column_views read" on public.column_views for select using (true);

create or replace function public.increment_column_view(p_id text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.column_views (column_id, views)
  values (left(p_id, 100), 1)
  on conflict (column_id)
  do update set views = public.column_views.views + 1, updated_at = now();
$$;

revoke all on function public.increment_column_view(text) from public;
grant execute on function public.increment_column_view(text) to anon, authenticated;
