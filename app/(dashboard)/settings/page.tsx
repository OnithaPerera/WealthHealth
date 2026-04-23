import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PageTransition from '@/components/layout/PageTransition'
import SettingsManager from '@/components/settings/SettingsManager'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings — WealthHealth' }

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('family_members')
    .select('family_id, role, display_name')
    .eq('user_id', user.id)
    .single()

  if (!member?.family_id) {
    return (
      <PageTransition>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Join a family group to view settings.
        </div>
      </PageTransition>
    )
  }

  const { data: allMembers } = await supabase
    .from('family_members')
    .select('*')
    .eq('family_id', member.family_id)

  return (
    <PageTransition>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>Settings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.15rem' }}>
            Manage family connections and Webhooks
          </p>
        </div>

        <SettingsManager 
          familyId={member.family_id}
          userId={user.id}
          members={allMembers ?? []}
          isOwner={member.role === 'owner'}
        />
      </div>
    </PageTransition>
  )
}

