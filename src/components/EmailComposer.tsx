'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { EmailTemplate, Lead } from '@/types'

interface Props {
  lead: Lead
  onSent: () => void
  onCancel: () => void
}

export default function EmailComposer({ lead, onSent, onCancel }: Props) {
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/templates').then(r => r.json()).then(setTemplates)
  }, [])

  function applyTemplate(id: string | null) {
    if (!id) return
    const t = templates.find(t => t.id === id)
    if (!t) return
    setSubject(t.subject)
    setBody(t.body.replace(/{{name}}/g, lead.name))
  }

  async function send() {
    if (!lead.email) return setError('Lead has no email address')
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId: lead.id, to: lead.email, subject, body }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.needsAuth) {
          window.location.href = '/api/auth/gmail'
          return
        }
        throw new Error(data.error)
      }
      onSent()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Send failed')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>Template</Label>
        <Select onValueChange={applyTemplate}>
          <SelectTrigger><SelectValue placeholder="Choose a template..." /></SelectTrigger>
          <SelectContent>
            {templates.map(t => (
              <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>To</Label>
        <Input value={lead.email ?? ''} readOnly className="bg-zinc-50" />
      </div>

      <div className="space-y-1.5">
        <Label>Subject</Label>
        <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Email subject..." />
      </div>

      <div className="space-y-1.5">
        <Label>Body</Label>
        <Textarea value={body} onChange={e => setBody(e.target.value)} rows={8} placeholder="Write your pitch..." />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={send} disabled={sending || !subject || !body}>
          {sending ? 'Sending...' : 'Send Email'}
        </Button>
      </div>
    </div>
  )
}
