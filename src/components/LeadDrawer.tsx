'use client'

import { useEffect, useState } from 'react'
import { Activity, Lead } from '@/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import EmailComposer from './EmailComposer'
import { formatDistanceToNow } from 'date-fns'

const STATUS_COLORS: Record<string, string> = {
  found: 'bg-zinc-100 text-zinc-600',
  contacted: 'bg-blue-100 text-blue-700',
  replied: 'bg-yellow-100 text-yellow-700',
  interested: 'bg-orange-100 text-orange-700',
  client: 'bg-green-100 text-green-700',
  dead: 'bg-red-100 text-red-600',
}

interface Props {
  lead: Lead
  onClose: () => void
  onUpdated: (lead: Lead) => void
}

export default function LeadDrawer({ lead, onClose, onUpdated }: Props) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [view, setView] = useState<'overview' | 'email'>('overview')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/leads/${lead.id}/activities`)
      .then(r => r.json())
      .then(setActivities)
  }, [lead.id])

  async function addNote() {
    if (!note.trim()) return
    setSaving(true)
    await fetch(`/api/leads/${lead.id}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'note', body: note }),
    })
    const fresh = await fetch(`/api/leads/${lead.id}/activities`).then(r => r.json())
    setActivities(fresh)
    setNote('')
    setSaving(false)
  }

  async function updateStatus(status: string) {
    const res = await fetch(`/api/leads/${lead.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    const updated = await res.json()
    onUpdated(updated)

    await fetch(`/api/leads/${lead.id}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'status_change', body: `Status changed to ${status}` }),
    })
    const fresh = await fetch(`/api/leads/${lead.id}/activities`).then(r => r.json())
    setActivities(fresh)
  }

  const STATUSES = ['found', 'contacted', 'replied', 'interested', 'client', 'dead']

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-[520px] bg-white shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">{lead.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[lead.status]}`}>
                {lead.status}
              </span>
              {lead.niche && <span className="text-xs text-zinc-400">{lead.niche}</span>}
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-700 text-xl leading-none">✕</button>
        </div>

        {/* Status pipeline */}
        <div className="px-6 py-3 border-b flex gap-1 overflow-x-auto">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => updateStatus(s)}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                lead.status === s
                  ? STATUS_COLORS[s] + ' ring-1 ring-offset-1 ring-current'
                  : 'bg-zinc-50 text-zinc-500 hover:bg-zinc-100'
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="px-6 flex gap-4 border-b text-sm">
          {(['overview', 'email'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`py-2.5 border-b-2 transition-colors ${
                view === v ? 'border-zinc-900 font-medium text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-700'
              }`}
            >
              {v === 'overview' ? 'Overview' : 'Send Email'}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {view === 'email' ? (
            <EmailComposer
              lead={lead}
              onSent={() => {
                setView('overview')
                fetch(`/api/leads/${lead.id}/activities`).then(r => r.json()).then(setActivities)
              }}
              onCancel={() => setView('overview')}
            />
          ) : (
            <div className="space-y-6">
              {/* Creator stats */}
              <div>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Stats</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {lead.yt_subscribers && <div><span className="text-zinc-400">YT:</span> {lead.yt_subscribers} subs</div>}
                  {lead.spotify_monthly && <div><span className="text-zinc-400">Spotify:</span> {lead.spotify_monthly}/mo</div>}
                  {lead.fb_followers && <div><span className="text-zinc-400">Facebook:</span> {lead.fb_followers}</div>}
                  {lead.snap_followers && <div><span className="text-zinc-400">Snapchat:</span> {lead.snap_followers}</div>}
                  {lead.email && <div><span className="text-zinc-400">Email:</span> {lead.email}</div>}
                  {lead.channel_url && (
                    <div><a href={lead.channel_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs">Channel link ↗</a></div>
                  )}
                </div>
                {lead.platforms.length > 0 && (
                  <div className="flex gap-1 mt-2">
                    {lead.platforms.map(p => (
                      <Badge key={p} variant="outline" className="text-xs capitalize">{p}</Badge>
                    ))}
                  </div>
                )}
                {lead.status === 'client' && lead.monthly_earnings > 0 && (
                  <div className="mt-2 text-sm font-medium text-green-700">
                    ${lead.monthly_earnings.toLocaleString()}/mo earnings
                  </div>
                )}
              </div>

              {/* Notes */}
              {lead.notes && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Notes</h3>
                  <p className="text-sm text-zinc-600 whitespace-pre-wrap">{lead.notes}</p>
                </div>
              )}

              {/* Activity log */}
              <div>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Activity</h3>
                <div className="space-y-3">
                  {activities.map(a => (
                    <div key={a.id} className="text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          a.type === 'email_sent' ? 'bg-blue-50 text-blue-600' :
                          a.type === 'note' ? 'bg-zinc-50 text-zinc-500' :
                          a.type === 'status_change' ? 'bg-yellow-50 text-yellow-600' :
                          'bg-zinc-50 text-zinc-500'
                        }`}>
                          {a.type.replace('_', ' ')}
                        </span>
                        <span className="text-zinc-400 text-xs">
                          {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      {a.subject && <div className="mt-0.5 font-medium text-zinc-700">{a.subject}</div>}
                      {a.body && <div className="mt-0.5 text-zinc-500 whitespace-pre-wrap text-xs">{a.body}</div>}
                    </div>
                  ))}
                  {activities.length === 0 && (
                    <p className="text-sm text-zinc-400">No activity yet.</p>
                  )}
                </div>
              </div>

              {/* Add note */}
              <div className="space-y-2">
                <Textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Add a note..."
                  rows={2}
                />
                <Button size="sm" onClick={addNote} disabled={saving || !note.trim()}>
                  {saving ? 'Saving...' : 'Add Note'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
