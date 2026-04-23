import { NextResponse } from 'next/server'
import { parseHNBSms, isHNBSms } from '@/lib/kiwi-parser/hnb-sms'

export async function POST(request: Request) {
  try {
    const { raw_text } = await request.json()

    if (!raw_text || typeof raw_text !== 'string') {
      return NextResponse.json({ error: 'raw_text is required' }, { status: 400 })
    }

    const trimmed = raw_text.trim()

    if (isHNBSms(trimmed)) {
      const parsed = parseHNBSms(trimmed)
      if (parsed) {
        return NextResponse.json({ success: true, bank: 'HNB', data: parsed })
      }
      return NextResponse.json({
        error: 'hnb_parse_failed',
        message: 'Detected HNB SMS but could not extract data. Check format.',
      }, { status: 422 })
    }

    return NextResponse.json({
      error: 'unrecognized_bank',
      message: 'SMS format not recognized. Currently only HNB is supported.',
    }, { status: 422 })

  } catch {
    return NextResponse.json({ error: 'server_error' }, { status: 500 })
  }
}
