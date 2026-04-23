'use client'

import CurrencyToggle from '@/components/dashboard/CurrencyToggle'
import { useApp } from '@/components/providers/AppProvider'
import { Bell, Shield, User } from 'lucide-react'

export default function TopNav() {
  const { user, isOwner } = useApp()
  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User'

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <header style={{
      background: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      <div style={{
        padding: '0 1.25rem',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        maxWidth: '1400px',
        margin: '0 auto',
        width: '100%',
      }}>

        {/* Left: Greeting */}
        <div style={{ minWidth: 0, flex: '0 1 auto' }}>
          <p style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.9rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {greeting}, {displayName.split(' ')[0]}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            {isOwner ? (
              <Shield size={10} color="var(--primary-light)" />
            ) : (
              <User size={10} color="var(--text-muted)" />
            )}
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              {isOwner ? 'Owner' : 'Viewer'}
            </p>
          </div>
        </div>

        {/* Right: Currency toggle + actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexShrink: 0 }}>
          <CurrencyToggle />

          <button
            aria-label="Notifications"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              transition: 'border-color 0.2s, color 0.2s',
              flexShrink: 0,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--primary-light)'
              e.currentTarget.style.color = 'var(--primary-light)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.color = 'var(--text-secondary)'
            }}
          >
            <Bell size={15} />
          </button>

          {/* Avatar */}
          <div style={{
            width: '36px',
            height: '36px',
            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '0.85rem',
            fontWeight: 700,
            flexShrink: 0,
            boxShadow: '0 0 12px rgba(79,70,229,0.3)',
          }}>
            {displayName.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  )
}
