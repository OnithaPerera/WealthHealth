import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppProvider } from '@/components/providers/AppProvider'
import Sidebar from '@/components/layout/Sidebar'
import MobileNav from '@/components/layout/MobileNav'
import TopNav from '@/components/layout/TopNav'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('family_members')
    .select('role')
    .eq('user_id', user.id)
    .single()

  const role = (member?.role as 'owner' | 'viewer') ?? 'owner'

  return (
    <AppProvider initialRole={role}>
      {/* App Shell: Fixed 100% dynamic viewport height */}
      <div className="flex h-[100dvh] overflow-hidden" style={{ background: 'var(--bg-base)' }}>

        {/* Desktop Sidebar — hidden on mobile, flex on lg+ */}
        <div className="hidden lg:flex flex-shrink-0 z-20">
          <Sidebar />
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col flex-1 min-w-0 h-full relative">
          {/* Top Nav is sticky inside this flex parent */}
          <div className="flex-shrink-0 z-20">
            <TopNav />
          </div>
          
          {/* Scrollable Page Content */}
          <main
            id="main-scroll-container"
            className="flex-1 overflow-y-auto"
            style={{
              padding: '1.25rem',
              paddingBottom: 'calc(5.5rem + env(safe-area-inset-bottom))', // padding for mobile bottom nav
              width: '100%',
              maxWidth: '1400px',
              margin: '0 auto',
            }}
          >
            {children}
          </main>
        </div>

        {/* Mobile Bottom Nav */}
        <div className="lg:hidden absolute bottom-0 left-0 right-0 z-50">
          <MobileNav />
        </div>
      </div>
    </AppProvider>
  )
}
