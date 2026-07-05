import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/gmail'
import { getServiceClient } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const supabase = getServiceClient()
  const { leadId, to, subject, body, accessToken, refreshToken } = await req.json()

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: 'Gmail not connected. Please connect Gmail first.' }, { status: 401 })
  }

  try {
    await sendEmail({ accessToken, refreshToken, to, subject, body })

    // Log to activity
    await supabase.from('activities').insert({
      lead_id: leadId,
      type: 'email_sent',
      subject,
      body,
    })

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to send email'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
