'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Suspense } from 'react'

function OrderForm() {
  const params  = useSearchParams()
  const tableNum = parseInt(params.get('table') ?? '1')

  const [name, setName]   = useState('')
  const [qty,  setQty]    = useState(1)
  const [done, setDone]   = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function placeOrder() {
    if (!name.trim()) { setError('Please enter your name.'); return }
    setError('')
    setLoading(true)
    const { error: dbErr } = await supabase
      .from('orders')
      .insert({ name: name.trim(), table_num: tableNum, quantity: qty })
    setLoading(false)
    if (dbErr) { setError('Something went wrong. Please try again.'); return }
    setDone(true)
  }

  if (done) return (
    <div className="flex flex-col items-center text-center py-20 px-6">
      <div className="animate-pop-in w-24 h-24 rounded-full flex items-center justify-center text-5xl mb-6"
           style={{ background: '#EBF5EF' }}>✅</div>
      <h2 className="font-display text-3xl mb-3">Order received!</h2>
      <p className="text-lg mb-8" style={{ color: 'var(--char-soft)' }}>
        Preparing your croques for <strong style={{ color: 'var(--char)' }}>Table {tableNum}</strong>.<br />
        We'll bring them over soon!
      </p>
      <div className="flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-base mb-6"
           style={{ background: '#EBF5EF', color: '#2E7D5E' }}>
        🥪 {qty} croque{qty > 1 ? 's' : ''} on the way
      </div>
      <button
        onClick={() => { setDone(false); setQty(1); setName('') }}
        className="w-full max-w-xs py-4 rounded-2xl font-semibold text-base border transition-all"
        style={{ borderColor: 'rgba(44,31,14,0.15)', color: 'var(--char-mid)', background: 'white' }}
      >
        + Place another order
      </button>
    </div>
  )

  return (
    <div className="max-w-md mx-auto px-4 py-8 pb-16">
      {/* Table badge */}
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-8"
           style={{ background: 'var(--toast-light)', color: 'var(--toast-dark)', border: '1px solid rgba(200,136,42,0.3)' }}>
        <span className="animate-pulse-dot w-2 h-2 rounded-full" style={{ background: 'var(--toast)' }} />
        Table {tableNum}
      </div>

      <h1 className="font-display text-4xl leading-tight mb-2">What would you<br />like?</h1>
      <p className="text-base mb-10" style={{ color: 'var(--char-soft)' }}>
        Fresh croque-monsieur, hot from the kitchen.
      </p>

      {/* Food card */}
      <div className="rounded-2xl p-5 mb-6 border" style={{ background: 'white', borderColor: 'rgba(44,31,14,0.1)', boxShadow: '0 2px 12px rgba(44,31,14,0.07)' }}>
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
               style={{ background: 'var(--toast-light)' }}>🥪</div>
          <div>
            <p className="font-display text-xl">Croque-Monsieur</p>
            <p className="text-sm" style={{ color: 'var(--char-soft)' }}>Delicious affordable croque-monsieur</p>
          </div>
        </div>
        {/* Qty control */}
        <div className="flex items-center justify-between p-2 rounded-2xl" style={{ background: 'var(--cream)' }}>
          <button
            onClick={() => setQty(q => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-all active:scale-90 disabled:opacity-30"
            style={{ background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', border: 'none', cursor: qty <= 1 ? 'not-allowed' : 'pointer' }}
          >−</button>
          <span className="font-display text-4xl" style={{ minWidth: 60, textAlign: 'center' }}>{qty}</span>
          <button
            onClick={() => setQty(q => Math.min(20, q + 1))}
            disabled={qty >= 20}
            className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-all active:scale-90 disabled:opacity-30"
            style={{ background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', border: 'none', cursor: qty >= 20 ? 'not-allowed' : 'pointer' }}
          >+</button>
        </div>
      </div>

      {/* Name input */}
      <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--char-soft)' }}>
        Your name
      </label>
      <input
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && placeOrder()}
        placeholder="e.g. Marie"
        className="w-full px-5 py-7 rounded-2xl text-2xl outline-none transition-all"
        style={{
          border: error ? '1.5px solid #E24B4A' : '1.5px solid rgba(44,31,14,0.15)',
          background: 'white',
          color: 'var(--char)',
          fontFamily: 'DM Sans, sans-serif',
          boxShadow: '0 2px 12px rgba(44,31,14,0.07)',
        }}
        autoComplete="off"
      />
      {error && <p className="text-sm mt-2" style={{ color: '#E24B4A' }}>{error}</p>}

      <button
        onClick={placeOrder}
        disabled={loading}
        className="w-full py-8 rounded-2xl text-3xl font-semibold text-white mt-6 transition-all active:scale-98 disabled:opacity-50"
        style={{
          background: 'var(--toast)',
          boxShadow: '0 4px 16px rgba(200,136,42,0.35)',
          fontFamily: 'DM Sans, sans-serif',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'Placing order…' : '🧀 Place Order'}
      </button>
    </div>
  )
}

export default function OrderPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center" style={{ color: 'var(--char-soft)' }}>Loading…</div>}>
      <OrderForm />
    </Suspense>
  )
}
