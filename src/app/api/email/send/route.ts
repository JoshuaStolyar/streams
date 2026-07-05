import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/gmail'
import { getServiceClient } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const supabase = getServiceClient()
  const { leadId, to, subject, body } = await req.json()

  const accessToken = req.cookies.get('gmail_access_token')?.value
  const refreshToken = req.cookies.get('gmail_refresh_token')?.value

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: 'Gmail not connected', needsAuth: true }, { status: 401 })
  }

  try {
    await sendEmail({ accessToken, refreshToken, to, subject, body })

    await supabase.from('activities').insert({
      lead_id: leadId,
      type: 'email_sent',
      subject,
      body,
    })

    // Also update lead status to 'contacted' if it was 'found'
    await supabase
      .from('leads')
      .update({ status: 'contacted' })
      .eq('id', leadId)
      .eq('status', 'found')

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to send email'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
