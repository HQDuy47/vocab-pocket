-- Quyền quản trị. Chạy sau units.sql và progress.sql: dán vào Supabase > SQL Editor rồi bấm Run. Chạy lại không mất dữ liệu.
-- Cấp quyền cho admin đầu tiên (chạy riêng, thay email của tài khoản đã đăng ký); các admin sau cấp ở trang quản trị:
--   insert into public.admins select id from auth.users where email = 'ban@example.com';
-- Gỡ quyền:
--   delete from public.admins where user_id = (select id from auth.users where email = 'ban@example.com');
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
-- Không có policy nào: API không đọc hay ghi thẳng được bảng này, chỉ qua các hàm bên dưới.
alter table public.admins enable row level security;
revoke all on table public.admins from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- Bài học: ai cũng đọc được, chỉ admin ghi được.
grant insert, update, delete on table public.units to authenticated;
drop policy if exists "Admin insert" on public.units;
create policy "Admin insert" on public.units for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admin update" on public.units;
create policy "Admin update" on public.units for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admin delete" on public.units;
create policy "Admin delete" on public.units for delete to authenticated using ((select public.is_admin()));

-- Bản nháp để ở bảng riêng, chỉ admin thấy; bảng units luôn là bản đã đăng.
create table if not exists public.unit_drafts (
  id text primary key,
  data jsonb not null
);
alter table public.unit_drafts enable row level security;
revoke all on table public.unit_drafts from anon, authenticated;
grant select, insert, update, delete on table public.unit_drafts to authenticated;
drop policy if exists "Admin only" on public.unit_drafts;
create policy "Admin only" on public.unit_drafts for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Người dùng. progress.data do người học tự ghi nên có thể sai kiểu: kiểm tra trước khi đếm.
create or replace function public.admin_users()
returns table (id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz, locked boolean, admin boolean, days int, exercises int)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at, coalesce(u.banned_until > now(), false), a.user_id is not null,
      case when jsonb_typeof(p.data -> 'days') = 'array' then jsonb_array_length(p.data -> 'days') else 0 end,
      (select count(*)::int from jsonb_object_keys(case when jsonb_typeof(p.data -> 'ex') = 'object' then p.data -> 'ex' else '{}' end))
    from auth.users u
    left join public.progress p on p.user_id = u.id
    left join public.admins a on a.user_id = u.id
    order by u.created_at desc;
end $$;

-- Khóa: không đăng nhập được nữa; máy đang đăng nhập bị thoát khi phiên hết hạn (mặc định trong vòng 1 giờ).
create or replace function public.admin_set_locked(uid uuid, locked boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
  if exists (select 1 from public.admins where user_id = uid) then raise exception 'target is an admin'; end if;
  -- không dùng 'infinity': Supabase Auth không đọc được giá trị đó
  update auth.users set banned_until = case when locked then now() + interval '100 years' end where auth.users.id = uid;
  if not found then raise exception 'user not found'; end if;
end $$;

-- Xóa tài khoản kèm tiến độ (progress có on delete cascade).
create or replace function public.admin_delete_user(uid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
  if exists (select 1 from public.admins where user_id = uid) then raise exception 'target is an admin'; end if;
  delete from auth.users where auth.users.id = uid;
end $$;

-- Đặt lại mật khẩu và đăng xuất mọi máy. pgcrypto có sẵn trong schema extensions của Supabase.
create or replace function public.admin_set_password(uid uuid, password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
  if exists (select 1 from public.admins where user_id = uid) then raise exception 'target is an admin'; end if;
  if password is null or length(password) < 8 or octet_length(password) > 72 then raise exception 'bad password length'; end if;
  update auth.users set encrypted_password = extensions.crypt(password, extensions.gen_salt('bf', 10)) where auth.users.id = uid;
  if not found then raise exception 'user not found'; end if;
  delete from auth.sessions where auth.sessions.user_id = uid;
end $$;

-- Cấp hoặc gỡ quyền admin. Không tự gỡ được chính mình, nên luôn còn ít nhất một admin.
create or replace function public.admin_set_admin(uid uuid, make boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
  if uid = (select auth.uid()) then raise exception 'cannot change yourself'; end if;
  if make then insert into public.admins values (uid) on conflict do nothing;
  else delete from public.admins where user_id = uid; end if;
end $$;

revoke all on function public.is_admin(), public.admin_users(), public.admin_set_locked(uuid, boolean), public.admin_delete_user(uuid), public.admin_set_password(uuid, text), public.admin_set_admin(uuid, boolean) from public, anon;
grant execute on function public.is_admin(), public.admin_users(), public.admin_set_locked(uuid, boolean), public.admin_delete_user(uuid), public.admin_set_password(uuid, text), public.admin_set_admin(uuid, boolean) to authenticated;
