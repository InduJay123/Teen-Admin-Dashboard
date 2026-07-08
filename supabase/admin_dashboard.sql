create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

grant execute on function public.is_admin() to authenticated;

alter table public.chat_messages enable row level security;
alter table public.chat_conversations enable row level security;
alter table public.meeting_requests enable row level security;

drop policy if exists "Admins read chat messages" on public.chat_messages;
drop policy if exists "Admins read conversations" on public.chat_conversations;
drop policy if exists "Admins update conversations" on public.chat_conversations;
drop policy if exists "Admins read meetings" on public.meeting_requests;
drop policy if exists "Admins update meetings" on public.meeting_requests;
drop policy if exists "Users read own admin membership" on public.admin_users;

create policy "Admins read chat messages" on public.chat_messages
for select to authenticated using (public.is_admin());

create policy "Admins read conversations" on public.chat_conversations
for select to authenticated using (public.is_admin());

create policy "Admins update conversations" on public.chat_conversations
for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admins read meetings" on public.meeting_requests
for select to authenticated using (public.is_admin());

create policy "Admins update meetings" on public.meeting_requests
for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Users read own admin membership" on public.admin_users
for select to authenticated using (user_id = auth.uid());

do $$ begin
  alter publication supabase_realtime add table public.chat_conversations;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.meeting_requests;
exception when duplicate_object then null; end $$;

-- Create the auth user first, then:
-- insert into public.admin_users(user_id) values ('AUTH_USER_UUID');
