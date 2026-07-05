export type LeadStatus = 'found' | 'contacted' | 'replied' | 'interested' | 'client' | 'dead'
export type ActivityType = 'email_sent' | 'email_received' | 'note' | 'status_change' | 'call'

export interface Lead {
  id: string
  created_at: string
  updated_at: string
  name: string
  channel_url: string | null
  email: string | null
  niche: string | null
  yt_subscribers: string | null
  spotify_monthly: string | null
  fb_followers: string | null
  snap_followers: string | null
  status: LeadStatus
  platforms: string[]
  notes: string | null
  monthly_earnings: number
}

export interface Activity {
  id: string
  created_at: string
  lead_id: string
  type: ActivityType
  subject: string | null
  body: string | null
  metadata: Record<string, unknown>
}

export interface EmailTemplate {
  id: string
  created_at: string
  name: string
  subject: string
  body: string
  platform: string | null
}
