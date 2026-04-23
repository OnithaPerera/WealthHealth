import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const res = await fetch(
      'https://api.frankfurter.app/latest?from=AUD&to=LKR,USD',
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) throw new Error('Upstream failed')
    const data = await res.json()

    // Also get USD rates
    const res2 = await fetch(
      'https://api.frankfurter.app/latest?from=USD&to=LKR',
      { next: { revalidate: 3600 } }
    )
    const data2 = await res2.json()

    return NextResponse.json({
      AUD_LKR: data.rates.LKR,
      AUD_USD: data.rates.USD,
      USD_LKR: data2.rates.LKR,
      date: data.date,
    })
  } catch {
    // Return fallback rates
    return NextResponse.json({
      AUD_LKR: 245.0,
      AUD_USD: 0.65,
      USD_LKR: 377.0,
      date: 'fallback',
    })
  }
}
