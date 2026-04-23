'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, ArrowLeftRight, BarChart3, Home, Clock,
  MessageSquare, GraduationCap, Settings, TrendingUp, LogOut
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/transactions', icon: ArrowLeftRight,  label: 'Transactions' },
  { href: '/analytics',    icon: BarChart3,        label: 'Analytics' },
  { href: '/rent',         icon: Home,             label: 'Rent' },
  { href: '/work-hours',   icon: Clock,            label: 'Work Hours' },
  { href: '/sms-parser',   icon: MessageSquare,    label: 'SMS Parser' },
  { href: '/uni-fees',     icon: GraduationCap,    label: 'Uni Fees' },
  { href: '/settings',     icon: Settings,         label: 'Settings' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside style={{
      width: '240px',
      minHeight: '100vh',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '1.5rem 1rem',
      position: 'sticky',
      top: 0,
      flexShrink: 0,
    }}>
      {/* Logo */}
      <Link href="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <div style={{
          width: '36px', height: '36px',
          background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
          borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 16px rgba(79,70,229,0.4)',
          flexShrink: 0,
        }}>
          <TrendingUp size={18} color="white" />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
          WealthHealth
        </span>
      </Link>

      {/* Nav items */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link key={href} href={href} style={{ textDecoration: 'none' }}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.625rem 0.875rem',
                  borderRadius: '10px',
                  background: isActive ? 'rgba(79,70,229,0.15)' : 'transparent',
                  border: isActive ? '1px solid rgba(79,70,229,0.3)' : '1px solid transparent',
                  color: isActive ? 'var(--primary-light)' : 'var(--text-secondary)',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 500 : 400,
                  transition: 'all 0.15s',
                  cursor: 'pointer',
                }}
              >
                <Icon size={18} stroke={isActive ? '#6366f1' : 'currentColor'} />
                {label}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <button
        onClick={handleLogout}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.625rem 0.875rem',
          borderRadius: '10px',
          background: 'transparent',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          cursor: 'pointer',
          width: '100%',
          textAlign: 'left',
          transition: 'color 0.15s',
        }}
        onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
        onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
      >
        <LogOut size={18} />
        Sign Out
      </button>
    </aside>
  )
}
