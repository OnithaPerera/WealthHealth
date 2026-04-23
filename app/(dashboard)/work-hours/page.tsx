import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PageTransition from '@/components/layout/PageTransition'
import WorkHoursTracker from '@/components/work-hours/WorkHoursTracker'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Work Hours — WealthHealth' }

export default async function WorkHoursPage() {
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
          Join a family group to track work hours.
        </div>
      </PageTransition>
    )
  }

  // Fetch all fortnights
  const { data: fortnights } = await supabase
    .from('work_fortnights')
    .select('*, work_shifts(*)')
    .eq('family_id', member.family_id)
    .order('start_date', { ascending: false })

  return (
    <PageTransition>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>Work Hours</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.15rem' }}>
            Track your 48-hour student visa limit
          </p>
        </div>

        <WorkHoursTracker 
          fortnights={(fortnights ?? []) as any[]} 
          familyId={member.family_id} 
          isOwner={member.role === 'owner'} 
        />
      </div>
    </PageTransition>
  )
}

