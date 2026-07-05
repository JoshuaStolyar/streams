import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const accessToken = req.cookies.get('gmail_access_token')?.value
  return NextResponse.json({ connected: !!accessToken })
}
