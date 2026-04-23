'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ArrowLeftRight, BarChart3, MessageSquare, GraduationCap } from 'lucide-react'

const MOBILE_ITEMS = [
  { href: '/dashboard',    icon: LayoutDashboard, label: 'Home' },
  { href: '/transactions', icon: ArrowLeftRight,  label: 'Txns' },
  { href: '/analytics',    icon: BarChart3,        label: 'Analytics' },
  { href: '/sms-parser',   icon: MessageSquare,    label: 'SMS' },
  { href: '/uni-fees',     icon: GraduationCap,    label: 'Uni' },
]

export default function MobileNav() {
  const pathname = usePathname()

  return (
    <nav style={{
      width: '100%',

      background: 'rgba(15, 23, 42, 0.95)',
      backdropFilter: 'blur(16px)',
      borderTop: '1px solid var(--border)',
      display: 'grid',
      gridTemplateColumns: `repeat(${MOBILE_ITEMS.length}, 1fr)`,
      padding: '0.5rem 0 calc(0.5rem + env(safe-area-inset-bottom))',
      zIndex: 50,
    }}>
      {MOBILE_ITEMS.map(({ href, icon: Icon, label }) => {
        const isActive = pathname === href
        return (
          <Link key={href} href={href} style={{
            textDecoration: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.2rem',
            padding: '0.375rem',
            color: isActive ? 'var(--primary-light)' : 'var(--text-muted)',
            fontSize: '0.65rem',
            fontWeight: isActive ? 600 : 400,
            transition: 'color 0.15s',
          }}>
            <Icon size={22} />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
