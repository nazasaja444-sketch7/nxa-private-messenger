-- NXA schema for YOUR existing Supabase project.
-- Additive only: every object is prefixed "nxa_" and created with IF NOT EXISTS,
-- so nothing already in your database is dropped or overwritten.
-- Review it, then run it yourself in your SQL editor.

create table if not exists public.nxa_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_.]{3,30}$'),
  name text not null,
  about text not null default 'Hey there! I am using NXA.',
  avatar_url text,
  last_seen timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Roles live in their own table (never on profiles) to prevent privilege escalation.
create table if not exists public.nxa_user_roles (
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin')),
  primary key (user_id, role)
);

create table if not exists public.nxa_invite_codes (
  code text primary key,
  created_by uuid references auth.users(id),
  max_uses int not null default 1 check (max_uses > 0),
  uses int not null default 0,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.nxa_conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('direct','group')),
  name text, description text, avatar_url text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.nxa_conversation_members (
  conversation_id uuid references public.nxa_conversations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.nxa_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.nxa_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text, image_path text,
  created_at timestamptz not null default now(),
  check (body is not null or image_path is not null)
);
create index if not exists nxa_messages_conv_idx on public.nxa_messages(conversation_id, created_at);

create table if not exists public.nxa_message_receipts (
  message_id uuid references public.nxa_messages(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  delivered_at timestamptz, read_at timestamptz,
  primary key (message_id, user_id)
);

-- Helpers (security definer avoids recursive RLS).
create or replace function public.nxa_has_role(_uid uuid, _role text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.nxa_user_roles where user_id = _uid and role = _role) $$;

create or replace function public.nxa_is_member(_conv uuid, _uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.nxa_conversation_members where conversation_id = _conv and user_id = _uid) $$;

-- Invite-code redemption, called after sign-up. Atomic, so a code can't be overused.
create or replace function public.nxa_redeem_invite(_code text, _username text, _name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.nxa_invite_codes set uses = uses + 1
   where code = upper(_code) and not revoked and uses < max_uses;
  if not found then raise exception 'Invalid or used invitation code'; end if;
  insert into public.nxa_profiles(id, username, name) values (auth.uid(), lower(_username), _name);
end $$;

alter table public.nxa_profiles enable row level security;
alter table public.nxa_user_roles enable row level security;
alter table public.nxa_invite_codes enable row level security;
alter table public.nxa_conversations enable row level security;
alter table public.nxa_conversation_members enable row level security;
alter table public.nxa_messages enable row level security;
alter table public.nxa_message_receipts enable row level security;

create policy "nxa members read profiles" on public.nxa_profiles for select to authenticated using (true);
create policy "nxa own profile update" on public.nxa_profiles for update to authenticated using (id = auth.uid());
create policy "nxa owner removes profiles" on public.nxa_profiles for delete to authenticated using (public.nxa_has_role(auth.uid(),'owner'));
create policy "nxa roles self read" on public.nxa_user_roles for select to authenticated using (user_id = auth.uid() or public.nxa_has_role(auth.uid(),'owner'));
create policy "nxa owner manages invites" on public.nxa_invite_codes for all to authenticated
  using (public.nxa_has_role(auth.uid(),'owner')) with check (public.nxa_has_role(auth.uid(),'owner'));
create policy "nxa read own conversations" on public.nxa_conversations for select to authenticated using (public.nxa_is_member(id, auth.uid()));
create policy "nxa create conversations" on public.nxa_conversations for insert to authenticated with check (created_by = auth.uid());
create policy "nxa read memberships" on public.nxa_conversation_members for select to authenticated using (public.nxa_is_member(conversation_id, auth.uid()));
create policy "nxa creator adds members" on public.nxa_conversation_members for insert to authenticated
  with check (exists (select 1 from public.nxa_conversations c where c.id = conversation_id and c.created_by = auth.uid()));
create policy "nxa read messages" on public.nxa_messages for select to authenticated using (public.nxa_is_member(conversation_id, auth.uid()));
create policy "nxa send messages" on public.nxa_messages for insert to authenticated
  with check (sender_id = auth.uid() and public.nxa_is_member(conversation_id, auth.uid()));
create policy "nxa read receipts" on public.nxa_message_receipts for select to authenticated
  using (exists (select 1 from public.nxa_messages m where m.id = message_id and public.nxa_is_member(m.conversation_id, auth.uid())));
create policy "nxa write own receipts" on public.nxa_message_receipts for insert to authenticated with check (user_id = auth.uid());
create policy "nxa update own receipts" on public.nxa_message_receipts for update to authenticated using (user_id = auth.uid());

-- Private bucket for chat images: path = <conversation_id>/<file>.
insert into storage.buckets (id, name, public) values ('nxa-chat-images','nxa-chat-images', false) on conflict (id) do nothing;
create policy "nxa members read images" on storage.objects for select to authenticated
  using (bucket_id = 'nxa-chat-images' and public.nxa_is_member(((storage.foldername(name))[1])::uuid, auth.uid()));
create policy "nxa members upload images" on storage.objects for insert to authenticated
  with check (bucket_id = 'nxa-chat-images' and public.nxa_is_member(((storage.foldername(name))[1])::uuid, auth.uid()));

-- Realtime for new messages and receipts.
alter publication supabase_realtime add table public.nxa_messages, public.nxa_message_receipts;

-- Finally, make yourself the owner (replace the id):
-- insert into public.nxa_user_roles(user_id, role) values ('<your-auth-user-id>', 'owner');
-- insert into public.nxa_invite_codes(code, max_uses) values ('NXA-WELCOME', 25);
