import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PageTransition from '@/components/layout/PageTransition'
import RentTracker from '@/components/rent/RentTracker'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Rent Tracker — WealthHealth' }

export default async function RentPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('family_members')
    .select('family_id, role')
    .eq('user_id', user.id)
    .single()

  if (!member?.family_id) {
    return (
      <PageTransition>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Join a family group to track rent.
        </div>
      </PageTransition>
    )
  }

  const [{ data: cycles }, { data: payments }] = await Promise.all([
    supabase.from('rent_cycles').select('*').eq('family_id', member.family_id).order('created_at', { ascending: false }),
    supabase.from('rent_payments').select('*, rent_cycles!inner(family_id)').eq('rent_cycles.family_id', member.family_id).order('paid_date', { ascending: false }).limit(20)
  ])

  return (
    <PageTransition>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>Rent Tracker</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.15rem' }}>
            Track your Australian rent cycles and payments
          </p>
        </div>

        <RentTracker 
          cycles={(cycles ?? []) as any[]} 
          payments={(payments ?? []) as any[]} 
          familyId={member.family_id} 
          isOwner={member.role === 'owner'} 
        />
      </div>
    </PageTransition>
  )
}

