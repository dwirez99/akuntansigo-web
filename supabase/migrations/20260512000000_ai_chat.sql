-- ============================================================
-- Phase 1: AI Chat feature tables (backward-safe)
-- ============================================================

-- 1. Chat sessions per user
create table public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 2. Chat message history
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- 3. AI parsed drafts (pending review by user)
create table public.ai_parsed_drafts (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.chat_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  parsed_data jsonb not null,
  status text not null default 'pending' check (status in ('pending','confirmed','rejected','edited')),
  created_at timestamptz not null default now()
);

-- 4. Trace which transaction came from AI (nullable = no breakage)
alter table public.transactions
  add column source_message_id uuid references public.chat_messages(id) on delete set null;

-- Enable RLS on new tables
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.ai_parsed_drafts enable row level security;

-- RLS policies for chat_sessions
create policy "Users can view their own chat sessions"
  on public.chat_sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own chat sessions"
  on public.chat_sessions for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own chat sessions"
  on public.chat_sessions for delete
  using (auth.uid() = user_id);

-- RLS policies for chat_messages (via session ownership)
create policy "Users can view their own chat messages"
  on public.chat_messages for select
  using (
    exists (
      select 1 from public.chat_sessions s
      where s.id = chat_messages.session_id
        and s.user_id = auth.uid()
    )
  );

create policy "Users can insert their own chat messages"
  on public.chat_messages for insert
  with check (
    exists (
      select 1 from public.chat_sessions s
      where s.id = chat_messages.session_id
        and s.user_id = auth.uid()
    )
  );

-- RLS policies for ai_parsed_drafts
create policy "Users can view their own drafts"
  on public.ai_parsed_drafts for select
  using (auth.uid() = user_id);

create policy "Users can insert their own drafts"
  on public.ai_parsed_drafts for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own drafts"
  on public.ai_parsed_drafts for update
  using (auth.uid() = user_id);
