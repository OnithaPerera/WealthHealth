import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { parseHNBSms } from '@/lib/kiwi-parser/hnb-sms'

// Ensure we use the Service Role key to bypass Row Level Security 
// because this webhook runs in the background without a user session JWT.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function POST(req: Request) {
  try {
    // 1. Verify URL parameters
    const url = new URL(req.url)
    const familyId = url.searchParams.get('fn')
    const userId = url.searchParams.get('uid')

    if (!familyId || !userId) {
      return NextResponse.json({ error: 'Missing fn (family_id) or uid (user_id) in URL' }, { status: 400 })
    }

    if (!supabaseServiceKey) {
      return NextResponse.json({ error: 'Server misconfiguration: SUPABASE_SERVICE_ROLE_KEY missing' }, { status: 500 })
    }

    // 2. Parse Body (Android app sends {"smsText": "HNB SMS..."})
    const body = await req.json()
    const rawText = body.smsText || body.raw_text

    if (!rawText) {
      return NextResponse.json({ error: 'Missing smsText in request body' }, { status: 400 })
    }

    // 3. Run the Kiwi Parser
    const parsed = parseHNBSms(rawText)
    if (!parsed) {
      return NextResponse.json({ error: 'Failed to parse SMS format' }, { status: 400 })
    }

    // 4. Insert into Supabase (Bypassing RLS with Service Key)
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

    const { data, error } = await supabaseAdmin
      .from('transactions')
      .insert({
        family_id: familyId,
        user_id: userId,
        amount_lkr: parsed.amount_lkr,
        merchant: parsed.merchant,
        category: parsed.category,
        transaction_date: parsed.date,
        balance_after_lkr: parsed.balance_after,
        transaction_type: parsed.type,
        bank_name: parsed.bank,
        source: 'sms',
        raw_sms_text: rawText,
      })
      .select()
      .single()

    if (error) {
      console.error('Webhook DB Error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, transaction: data }, { status: 201 })

  } catch (error: any) {
    console.error('Webhook payload error:', error)
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
