-- Streams: Creator Monetization Lead CRM
-- Run this in your Supabase SQL editor

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  -- Creator info
  name text not null,
  channel_url text,
  email text,
  niche text,

  -- Platform stats (stored as text to be flexible, e.g. "1.2M", "450K")
  yt_subscribers text,
  spotify_monthly text,
  fb_followers text,
  snap_followers text,

  -- Pipeline
  status text not null default 'found'
    check (status in ('found', 'contacted', 'replied', 'interested', 'client', 'dead')),

  -- Revenue streams we're pitching
  platforms text[] default '{}',

  -- Notes
  notes text,

  -- Client earnings (once they're a client)
  monthly_earnings numeric default 0
);

create table if not exists activities (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  lead_id uuid references leads(id) on delete cascade,
  type text not null check (type in ('email_sent', 'email_received', 'note', 'status_change', 'call')),
  subject text,
  body text,
  metadata jsonb default '{}'
);

create table if not exists email_templates (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  name text not null,
  subject text not null,
  body text not null,
  platform text -- which platform this pitch is for
);

-- Insert default email templates
insert into email_templates (name, subject, body, platform) values
(
  'Initial YouTube Comps Pitch',
  'Monetizing your content on YouTube compilations 🎬',
  'Hey {{name}},

I came across your channel and thought your content would be perfect for YouTube compilation channels — a fast-growing rev stream that''s completely passive once set up.

I run a small agency that handles the entire process: finding clips, editing, uploading, and scaling. You keep a revenue share.

Worth a quick chat?

— Josh',
  'youtube'
),
(
  'Spotify Pitch',
  'Getting your content onto Spotify 🎵',
  'Hey {{name}},

Quick question — are you distributing your content to Spotify yet? A lot of creators are pulling in an extra $500-2k/month just from repurposing their existing content.

I handle the whole setup. Would love to show you the numbers.

— Josh',
  'spotify'
),
(
  'Multi-Platform Pitch',
  'Extra revenue streams for your channel 💰',
  'Hey {{name}},

Love what you''re doing on YouTube. I work with creators to open up extra revenue streams across Spotify, Facebook, and Snapchat — completely hands-off for you.

Most creators I work with are adding $1-3k/month within 90 days.

Open to a quick call?

— Josh',
  'multi'
);

-- Trigger to keep updated_at fresh
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger leads_updated_at
  before update on leads
  for each row execute function update_updated_at();
