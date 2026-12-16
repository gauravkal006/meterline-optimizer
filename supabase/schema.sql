create table if not exists public.reports (
  id uuid primary key,
  public_snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  email text not null,
  company text,
  role text,
  spend_band text,
  report_id text,
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
