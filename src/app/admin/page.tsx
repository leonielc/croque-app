'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase, type Order } from '@/lib/supabase'

type Filter = 'all' | 'pending' | 'preparing' | 'delivered'

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  pending:   { bg: '#FFF8E7', color: '#E8A020', label: 'Pending'   },
  preparing: { bg: '#E8F0FE', color: '#1565C0', label: 'Preparing' },
  delivered: { bg: '#EBF5EF', color: '#2E7D5E', label: 'Delivered' },
  archived:  { bg: '#F0EDEA', color: '#9C7E5A', label: 'Archived'  },
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.value = 880
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    osc.start(); osc.stop(ctx.currentTime + 0.5)
  } catch {}
}

export default function AdminPage() {
  const [orders,  setOrders]  = useState<Order[]>([])
  const [filter,  setFilter]  = useState<Filter>('all')
  const [loading, setLoading] = useState(true)
  const [toast,   setToast]   = useState('')

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3500)
  }, [])

  useEffect(() => {
    supabase.from('orders').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setOrders((data as Order[]) ?? []); setLoading(false) })

    const channel = supabase
      .channel('orders-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, payload => {
        const o = payload.new as Order
        setOrders(prev => [o, ...prev])
        playBeep()
        showToast(`🔔 Nouvelle commande de ${o.name} (Table ${o.table_num})`)
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, payload => {
        const o = payload.new as Order
        setOrders(prev => prev.map(x => x.id === o.id ? o : x))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'orders' }, payload => {
        const oldId = payload.old.id
        setOrders(prev => prev.filter(x => x.id !== oldId))
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [showToast])

  async function advance(order: Order) {
    const next = order.status === 'pending' ? 'preparing' : 'delivered'
    await supabase.from('orders').update({ status: next }).eq('id', order.id)
  }

  async function toggleArchive(order: Order) {
    await supabase.from('orders').update({ archived: !order.archived }).eq('id', order.id)
  }

  async function deleteDeliveredOrders() {
    const deliveredCount = orders.filter(o => o.status === 'delivered').length
    if (deliveredCount === 0) return

    if (confirm(`Supprimer définitivement les ${deliveredCount} commandes livrées ?`)) {
      const { error } = await supabase.from('orders').delete().eq('status', 'delivered')
      if (error) {
        showToast('❌ Erreur lors de la suppression')
      } else {
        showToast(`🗑️ ${deliveredCount} commandes nettoyées`)
        setOrders(prev => prev.filter(o => o.status !== 'delivered'))
      }
    }
  }

  const visible = orders.filter(o => filter === 'all' || o.status === filter)
  const pending = orders.filter(o => o.status === 'pending').length
  const deliveredTotal = orders.filter(o => o.status === 'delivered').length
  const totalArticles = orders.reduce((s, o) => s + o.quantity, 0)

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-20">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="font-display text-3xl">Kitchen Dashboard</h1>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold" style={{ background: '#EBF5EF', color: '#2E7D5E' }}>
          <span className="animate-pulse-dot w-2 h-2 rounded-full" style={{ background: '#2E7D5E' }} />
          Live
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Commandes', value: orders.length },
          { label: 'Articles',  value: totalArticles },
          { label: 'En attente', value: pending },
        ].map(s => (
          <div key={s.label} className="rounded-2xl p-4 text-center border bg-white" style={{ borderColor: 'rgba(44,31,14,0.1)' }}>
            <span className="font-display text-4xl block">{s.value}</span>
            <span className="text-xs uppercase tracking-wider font-semibold block mt-1" style={{ color: 'var(--char-soft)' }}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mb-5 flex-wrap gap-2">
        <div className="flex gap-2 flex-wrap">
          {(['all','pending','preparing','delivered'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all border capitalize cursor-pointer"
              style={{
                background: filter === f ? 'var(--toast)' : 'white',
                borderColor: filter === f ? 'var(--toast)' : 'rgba(44,31,14,0.15)',
                color: filter === f ? 'white' : 'var(--char-soft)',
              }}
            >{f}</button>
          ))}
        </div>

        {deliveredTotal > 0 && (
          <button
            onClick={deleteDeliveredOrders}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all border cursor-pointer"
            style={{ background: '#FDF2F2', borderColor: '#F87171', color: '#DC2626' }}
          >
            🗑️ Effacer livrées ({deliveredTotal})
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {loading && <p className="text-center py-12" style={{ color: 'var(--char-soft)' }}>Chargement…</p>}

        {!loading && visible.length === 0 && (
          <div className="text-center py-16" style={{ color: 'var(--char-soft)' }}>
            <div className="text-5xl mb-4 opacity-40">🍽️</div>
            <p className="text-base">Aucune commande pour ce filtre.</p>
          </div>
        )}

        {visible.map(order => {
          const st = order.archived ? 'archived' : order.status
          const style = STATUS_STYLES[st]
          const nextLabel = order.status === 'pending' ? 'Marquer Préparation' : order.status === 'preparing' ? 'Marquer Livré' : null
          
          // Récupération de la liste des items (panier) ou repli sur l'ancien format
          const itemsList = (order as any).items || [{ name: (order as any).item || 'Onigiri', quantity: order.quantity, emoji: '🍙' }]

          return (
            <div
              key={order.id}
              className="animate-slide-in rounded-2xl p-4 flex items-start gap-4 border transition-opacity bg-white"
              style={{
                borderColor: 'rgba(44,31,14,0.1)',
                boxShadow: '0 2px 12px rgba(44,31,14,0.06)',
                opacity: order.archived ? 0.45 : 1,
              }}
            >
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-display text-lg font-bold flex-shrink-0"
                   style={{ background: 'var(--toast-light)', color: 'var(--toast-dark)' }}>
                {order.table_num}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-semibold text-base">{order.name}</p>
                  <span className="text-xs" style={{ color: 'var(--char-soft)' }}>{formatTime(order.created_at)}</span>
                </div>

                {/* Affichage des articles du panier */}
                <div className="flex flex-col gap-1 my-2">
                  {itemsList.map((i: any, idx: number) => (
                    <div key={idx} className="text-sm font-medium" style={{ color: 'var(--char-mid)' }}>
                      {i.emoji || '🍙'} {i.quantity} × {i.name}
                    </div>
                  ))}
                </div>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold flex-shrink-0 self-center"
                    style={{ background: style.bg, color: style.color }}>
                {style.label}
              </span>

              <div className="flex flex-col gap-1 flex-shrink-0">
                {nextLabel && (
                  <button
                    onClick={() => advance(order)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer"
                    style={{ background: 'var(--cream)', borderColor: 'rgba(44,31,14,0.15)', color: 'var(--char-mid)' }}
                  >{nextLabel}</button>
                )}
                <button
                  onClick={() => toggleArchive(order)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer"
                  style={{ background: order.archived ? '#EBF5EF' : 'var(--cream)', borderColor: order.archived ? '#2E7D5E' : 'rgba(44,31,14,0.15)', color: order.archived ? '#2E7D5E' : 'var(--char-soft)' }}
                >{order.archived ? 'Restaurer' : 'Archiver'}</button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-10 text-center">
        <button
          onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.href = '/login' }}
          className="text-sm px-4 py-2 rounded-xl border transition-all cursor-pointer"
          style={{ color: 'var(--char-soft)', borderColor: 'rgba(44,31,14,0.15)', background: 'white' }}
        >Se déconnecter</button>
      </div>
    </div>
  )
}