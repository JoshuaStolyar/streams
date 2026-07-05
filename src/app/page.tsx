'use client'

import { useEffect, useState } from 'react'
import { Lead, LeadStatus } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import LeadForm from '@/components/LeadForm'
import LeadDrawer from '@/components/LeadDrawer'

const STAGES: { key: LeadStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'found', label: 'Found' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'replied', label: 'Replied' },
  { key: 'interested', label: 'Interested' },
  { key: 'client', label: 'Clients' },
  { key: 'dead', label: 'Dead' },
]

const STATUS_COLORS: Record<string, string> = {
  found: 'bg-zinc-100 text-zinc-600',
  contacted: 'bg-blue-100 text-blue-700',
  replied: 'bg-yellow-100 text-yellow-700',
  interested: 'bg-orange-100 text-orange-700',
  client: 'bg-green-100 text-green-700',
  dead: 'bg-red-100 text-red-600',
}

const PLATFORM_ICONS: Record<string, string> = {
  youtube: 'YT',
  spotify: 'SP',
  facebook: 'FB',
  snapchat: 'SC',
}

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [filter, setFilter] = useState<LeadStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [selected, setSelected] = useState<Lead | null>(null)
  const [gmailConnected, setGmailConnected] = useState(false)

  useEffect(() => {
    fetch('/api/auth/gmail/status').then(r => r.json()).then(d => setGmailConnected(d.connected))
  }, [])

  useEffect(() => {
    const url = filter === 'all' ? '/api/leads' : `/api/leads?status=${filter}`
    fetch(url).then(r => r.json()).then(data => {
      if (Array.isArray(data)) setLeads(data)
    })
  }, [filter])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('gmail_connected')) {
      setGmailConnected(true)
      window.history.replaceState({}, '', '/')
    }
  }, [])

  const filtered = leads.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.email?.toLowerCase().includes(search.toLowerCase()) ||
    l.niche?.toLowerCase().includes(search.toLowerCase())
  )

  async function createLead(data: Partial<Lead>) {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const lead = await res.json()
    setLeads(prev => [lead, ...prev])
    setShowAdd(false)
  }

  function onLeadUpdated(updated: Lead) {
    setLeads(prev => prev.map(l => l.id === updated.id ? updated : l))
    setSelected(updated)
  }

  const totalClients = leads.filter(l => l.status === 'client').length
  const totalMonthly = leads.filter(l => l.status === 'client').reduce((sum, l) => sum + (l.monthly_earnings || 0), 0)
  const totalLeads = leads.length

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold tracking-tight">Streams</h1>
          <span className="text-xs text-zinc-400 font-medium">Creator CRM</span>
        </div>
        <div className="flex items-center gap-3">
          {!gmailConnected ? (
            <a href="/api/auth/gmail">
              <Button variant="outline" size="sm" className="text-xs">
                Connect Gmail
              </Button>
            </a>
          ) : (
            <span className="text-xs text-green-600 font-medium">✓ Gmail connected</span>
          )}
          <Button size="sm" onClick={() => setShowAdd(true)}>+ Add Lead</Button>
        </div>
      </header>

      <div className="px-6 py-4 grid grid-cols-3 gap-4 max-w-2xl">
        <div className="bg-white rounded-lg border px-4 py-3">
          <div className="text-2xl font-bold">{totalLeads}</div>
          <div className="text-xs text-zinc-400 mt-0.5">Total Leads</div>
        </div>
        <div className="bg-white rounded-lg border px-4 py-3">
          <div className="text-2xl font-bold">{totalClients}</div>
          <div className="text-xs text-zinc-400 mt-0.5">Active Clients</div>
        </div>
        <div className="bg-white rounded-lg border px-4 py-3">
          <div className="text-2xl font-bold text-green-600">${totalMonthly.toLocaleString()}</div>
          <div className="text-xs text-zinc-400 mt-0.5">Monthly Revenue</div>
        </div>
      </div>

      <div className="px-6 flex items-center gap-3 mb-4">
        <div className="flex gap-1 bg-white border rounded-lg p-1">
          {STAGES.map(s => (
            <button
              key={s.key}
              onClick={() => setFilter(s.key)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                filter === s.key
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search leads..."
          className="max-w-xs bg-white"
        />
      </div>

      <div className="px-6">
        <div className="bg-white border rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-zinc-400 text-sm">
              No leads yet. Hit &quot;+ Add Lead&quot; to get started.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-zinc-50 text-xs text-zinc-400 font-medium uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Creator</th>
                  <th className="text-left px-4 py-3">Niche</th>
                  <th className="text-left px-4 py-3">Platforms</th>
                  <th className="text-left px-4 py-3">Reach</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Earnings</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(lead => (
                  <tr
                    key={lead.id}
                    onClick={() => setSelected(lead)}
                    className="border-b last:border-0 hover:bg-zinc-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-900">{lead.name}</div>
                      {lead.email && <div className="text-xs text-zinc-400">{lead.email}</div>}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">{lead.niche ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {lead.platforms.map(p => (
                          <span key={p} className="text-xs bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded font-mono">
                            {PLATFORM_ICONS[p] ?? p}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {lead.yt_subscribers ? `${lead.yt_subscribers} YT` : lead.spotify_monthly ? `${lead.spotify_monthly} SP` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[lead.status]}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-green-700">
                      {lead.monthly_earnings > 0 ? `$${lead.monthly_earnings.toLocaleString()}/mo` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Lead</DialogTitle>
          </DialogHeader>
          <LeadForm onSave={createLead} onCancel={() => setShowAdd(false)} />
        </DialogContent>
      </Dialog>

      {selected && (
        <LeadDrawer
          lead={selected}
          onClose={() => setSelected(null)}
          onUpdated={onLeadUpdated}
        />
      )}
    </div>
  )
}
