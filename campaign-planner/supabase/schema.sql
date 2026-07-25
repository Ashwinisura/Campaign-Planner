-- ============================================================
-- AI-Powered Marketing Campaign Planner — Supabase Schema
-- Run this in the Supabase SQL Editor (or via `supabase db push`)
-- ============================================================

-- ---------- Tables ----------

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  product_name text not null,
  objective text not null,
  target_region text,
  target_language text default 'English',
  competitor_claim text,
  generated_personas jsonb,
  generated_viral_scripts jsonb,
  generated_ad_copy jsonb,
  generated_email_sequence jsonb,
  generated_counter_hooks jsonb,
  budget_allocation jsonb,
  rollout_calendar jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.user_brand_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  brand_name text not null,
  brand_voice_guidelines text,
  preferred_regional_slang text,
  created_at timestamptz default now()
);

-- ---------- Auto-update updated_at ----------

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_campaigns_updated_at on public.campaigns;
create trigger trg_campaigns_updated_at
before update on public.campaigns
for each row execute function public.set_updated_at();

-- ---------- Row Level Security ----------

alter table public.campaigns enable row level security;
alter table public.user_brand_profiles enable row level security;

drop policy if exists "Users can manage their own campaigns" on public.campaigns;
create policy "Users can manage their own campaigns"
on public.campaigns for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can manage their own brand profiles" on public.user_brand_profiles;
create policy "Users can manage their own brand profiles"
on public.user_brand_profiles for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- ---------- Helpful indexes ----------

create index if not exists idx_campaigns_user_id on public.campaigns(user_id);
create index if not exists idx_campaigns_created_at on public.campaigns(created_at desc);
