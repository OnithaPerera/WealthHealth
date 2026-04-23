import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PageTransition from '@/components/layout/PageTransition'
import AnalyticsCharts from '@/components/analytics/AnalyticsCharts'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Analytics — WealthHealth' }

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('family_members')
    .select('family_id')
    .eq('user_id', user.id)
    .single()

  if (!member?.family_id) {
    return (
      <PageTransition>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Join a family group to view analytics.
        </div>
      </PageTransition>
    )
  }

  // Fetch transactions for the last 60 days
  const sixtyDaysAgo = new Date()
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)
  
  const { data: transactions } = await supabase
    .from('transactions')
    .select('amount_lkr, category, transaction_date')
    .eq('family_id', member.family_id)
    .gte('transaction_date', sixtyDaysAgo.toISOString().split('T')[0])

  return (
    <PageTransition>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>Analytics</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.15rem' }}>
            Detailed spending breakdowns across categories and time
          </p>
        </div>

        <AnalyticsCharts transactions={(transactions ?? []) as any[]} />
      </div>
    </PageTransition>
  )
}

