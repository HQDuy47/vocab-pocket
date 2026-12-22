-- Tiến độ của từng tài khoản, mỗi người một dòng. Dán vào Supabase > SQL Editor rồi bấm Run. Chạy lại không mất dữ liệu.
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (octet_length(data::text) < 1000000)
);

-- Mỗi người chỉ đọc và ghi được dòng của chính mình.
alter table public.progress enable row level security;
revoke all on table public.progress from anon, authenticated;
grant select, insert, update on table public.progress to authenticated;

drop policy if exists "Read own progress" on public.progress;
create policy "Read own progress" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Insert own progress" on public.progress;
create policy "Insert own progress" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own progress" on public.progress;
create policy "Update own progress" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
