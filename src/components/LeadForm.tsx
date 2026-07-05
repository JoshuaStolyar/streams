'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Lead, LeadStatus } from '@/types'

const PLATFORMS = ['youtube', 'spotify', 'facebook', 'snapchat']
const NICHES = ['Finance', 'Fitness', 'Gaming', 'Lifestyle', 'Education', 'Comedy', 'News', 'Music', 'Podcast', 'Other']

interface Props {
  lead?: Lead
  onSave: (data: Partial<Lead>) => void
  onCancel: () => void
}

export default function LeadForm({ lead, onSave, onCancel }: Props) {
  const [form, setForm] = useState({
    name: lead?.name ?? '',
    email: lead?.email ?? '',
    channel_url: lead?.channel_url ?? '',
    niche: lead?.niche ?? '',
    yt_subscribers: lead?.yt_subscribers ?? '',
    spotify_monthly: lead?.spotify_monthly ?? '',
    fb_followers: lead?.fb_followers ?? '',
    snap_followers: lead?.snap_followers ?? '',
    status: (lead?.status ?? 'found') as LeadStatus,
    platforms: lead?.platforms ?? [],
    notes: lead?.notes ?? '',
    monthly_earnings: lead?.monthly_earnings ?? 0,
  })

  function togglePlatform(p: string) {
    setForm(f => ({
      ...f,
      platforms: f.platforms.includes(p) ? f.platforms.filter(x => x !== p) : [...f.platforms, p],
    }))
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Creator Name *</Label>
          <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="MrBeast, Alex Hormozi..." />
        </div>
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="creator@email.com" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Channel / Profile URL</Label>
          <Input value={form.channel_url} onChange={e => setForm(f => ({ ...f, channel_url: e.target.value }))} placeholder="https://youtube.com/@..." />
        </div>
        <div className="space-y-1.5">
          <Label>Niche</Label>
          <Select value={form.niche} onValueChange={v => setForm(f => ({ ...f, niche: v ?? '' }))}>
            <SelectTrigger><SelectValue placeholder="Select niche" /></SelectTrigger>
            <SelectContent>
              {NICHES.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Platforms to Pitch</Label>
        <div className="flex gap-2">
          {PLATFORMS.map(p => (
            <button
              key={p}
              type="button"
              onClick={() => togglePlatform(p)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                form.platforms.includes(p)
                  ? 'bg-zinc-900 text-white border-zinc-900'
                  : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-zinc-500">YT Subs</Label>
          <Input value={form.yt_subscribers} onChange={e => setForm(f => ({ ...f, yt_subscribers: e.target.value }))} placeholder="1.2M" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-zinc-500">Spotify Monthly</Label>
          <Input value={form.spotify_monthly} onChange={e => setForm(f => ({ ...f, spotify_monthly: e.target.value }))} placeholder="450K" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-zinc-500">FB Followers</Label>
          <Input value={form.fb_followers} onChange={e => setForm(f => ({ ...f, fb_followers: e.target.value }))} placeholder="200K" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-zinc-500">Snap Followers</Label>
          <Input value={form.snap_followers} onChange={e => setForm(f => ({ ...f, snap_followers: e.target.value }))} placeholder="80K" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Pipeline Status</Label>
          <Select value={form.status} onValueChange={v => v && setForm(f => ({ ...f, status: v as LeadStatus }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="found">Found</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="replied">Replied</SelectItem>
              <SelectItem value="interested">Interested</SelectItem>
              <SelectItem value="client">Client</SelectItem>
              <SelectItem value="dead">Dead</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Monthly Earnings ($)</Label>
          <Input
            type="number"
            value={form.monthly_earnings}
            onChange={e => setForm(f => ({ ...f, monthly_earnings: parseFloat(e.target.value) || 0 }))}
            placeholder="0"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Notes</Label>
        <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Anything relevant about this creator..." rows={3} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(form)} disabled={!form.name}>
          {lead ? 'Save Changes' : 'Add Lead'}
        </Button>
      </div>
    </div>
  )
}
