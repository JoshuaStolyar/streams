import { NextRequest, NextResponse } from 'next/server'
import { getTokensFromCode } from '@/lib/gmail'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')

  if (!code) {
    return NextResponse.redirect('/?gmail_error=no_code')
  }

  try {
    const tokens = await getTokensFromCode(code)
    // Store tokens in a cookie (httpOnly for refresh token)
    const res = NextResponse.redirect('/?gmail_connected=true')
    res.cookies.set('gmail_access_token', tokens.access_token ?? '', { httpOnly: true, path: '/' })
    res.cookies.set('gmail_refresh_token', tokens.refresh_token ?? '', { httpOnly: true, path: '/' })
    return res
  } catch {
    return NextResponse.redirect('/?gmail_error=auth_failed')
  }
}
