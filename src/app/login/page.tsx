'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const router = useRouter()

  async function handleLogin() {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    if (res.ok) router.push('/admin')
    else setError('Wrong password. Try again.')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--cream)' }}>
      <div className="w-full max-w-sm rounded-3xl p-8 border" style={{ background: 'white', borderColor: 'rgba(44,31,14,0.1)', boxShadow: '0 4px 24px rgba(44,31,14,0.09)' }}>
        <div className="text-center mb-8">
          <span className="text-4xl">🔒</span>
          <h1 className="font-display text-3xl mt-4 mb-1">Admin Access</h1>
          <p className="text-sm" style={{ color: 'var(--char-soft)' }}>Kitchen &amp; bar dashboard</p>
        </div>
        <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--char-soft)' }}>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          placeholder="Enter admin password"
          className="w-full px-4 py-4 rounded-xl text-base outline-none transition-all mb-4"
          style={{ border: '1.5px solid rgba(44,31,14,0.15)', background: 'var(--cream)', fontFamily: 'DM Sans, sans-serif' }}
          autoFocus
        />
        {error && <p className="text-sm mb-4" style={{ color: '#E24B4A' }}>{error}</p>}
        <button
          onClick={handleLogin}
          className="w-full py-4 rounded-xl text-base font-semibold text-white transition-all"
          style={{ background: 'var(--toast)', border: 'none', fontFamily: 'DM Sans, sans-serif', cursor: 'pointer' }}
        >
          Enter Dashboard →
        </button>
      </div>
    </div>
  )
}
