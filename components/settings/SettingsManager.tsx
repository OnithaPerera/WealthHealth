'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, Users, Link2, Shield, User as UserIcon, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function SettingsManager({ 
  familyId, 
  userId, 
  members,
  isOwner
}: { 
  familyId: string
  userId: string
  members: any[]
  isOwner: boolean
}) {
  const [copiedFn, setCopiedFn] = useState(false)
  const [copiedUid, setCopiedUid] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  function copyText(text: string, type: 'fn' | 'uid') {
    navigator.clipboard.writeText(text)
    if (type === 'fn') {
      setCopiedFn(true)
      setTimeout(() => setCopiedFn(false), 2000)
    } else {
      setCopiedUid(true)
      setTimeout(() => setCopiedUid(false), 2000)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Webhook API Keys (Only Owner needs these usually for the Android App) */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Link2 size={16} color="#6366f1" /> Developer / Android Sync Keys
        </h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
          Use these IDs to configure the automated Android SMS Forwarder Webhook. Do not share your User ID publicly.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem', fontWeight: 500 }}>Family ID (fn)</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input readOnly value={familyId} className="input-dark" style={{ flex: 1, color: 'var(--text-muted)' }} />
              <button onClick={() => copyText(familyId, 'fn')} className="btn-ghost" style={{ padding: '0 1rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                {copiedFn ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          {isOwner && (
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem', fontWeight: 500 }}>Your User ID (uid)</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input readOnly value={userId} className="input-dark" style={{ flex: 1, color: 'var(--text-muted)' }} />
                <button onClick={() => copyText(userId, 'uid')} className="btn-ghost" style={{ padding: '0 1rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  {copiedUid ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Family Members */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Users size={16} color="#0ea5e9" /> Family Members
          </h3>
          <span style={{ fontSize: '0.75rem', padding: '2px 8px', background: 'rgba(14,165,233,0.1)', color: '#38bdf8', borderRadius: '99px', fontWeight: 600 }}>
            {members.length} member{members.length !== 1 && 's'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {members.map(m => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: m.role === 'owner' ? '#4f46e520' : '#47556950', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {m.role === 'owner' ? <Shield size={18} color="#818cf8" /> : <UserIcon size={18} color="var(--text-muted)" />}
                </div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {m.display_name ?? 'Family Member'} {m.user_id === userId && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 400 }}>(You)</span>}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                    {m.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {isOwner && (
          <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              <strong style={{ color: 'var(--text-primary)' }}>Want to add a Viewer?</strong> Have them register for an account using their email. Then log into the Supabase Dashboard and manually add a row linking their `user_id` to your `family_id` with the role `viewer`.
            </p>
          </div>
        )}
      </motion.div>

      {/* Account Actions */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card" style={{ padding: '1.5rem' }}>
        <button onClick={handleLogout} className="btn-ghost" style={{ width: '100%', color: '#f87171', justifyContent: 'center', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <LogOut size={16} /> Sign Out
        </button>
      </motion.div>

    </div>
  )
}
