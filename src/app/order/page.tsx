'use client' 

import { useState } from 'react' 
import { useSearchParams } from 'next/navigation' 
import { supabase } from '@/lib/supabase' 
import { Suspense } from 'react' 

const PRODUCTS = [
  { id: 'onigiri', name: 'Tuna-mayo onigiri', price: 2, emoji: '🍙' },
  { id: 'chips_nature', name: "Chips Lay's Nature", price: 1.5, emoji: '🥔' },
  { id: 'chips_paprika', name: "Chips Lay's Paprika", price: 1.5, emoji: '🥔' },
  { id: 'chips_pickles', name: "Chips Lay's Pickles", price: 1.5, emoji: '🥔' },
  { id: 'gold_apple', name: 'Gold Apple 4.5% 33cl', price: 3.5, emoji: '🍺' },
  { id: 'cuvee_troll', name: 'Cuvée des trolls 7% 33cl', price: 3, emoji: '🍺' },
  { id: 'kasteel_rouge', name: 'Kasteel rouge 8% 33cl', price: 3, emoji: '🍺' },
  { id: 'chimay_bleue', name: 'Chimay bleue 9% 33cl', price: 3.5, emoji: '🍺' },
  { id: 'coca_normal', name: 'Coca-Cola normal 20cl', price: 2, emoji: '🥤'},
  { id: 'coca_zero', name: 'Coca-Cola zéro 33cl', price: 2, emoji: '🥤'},
  { id: 'fanta', name: 'Fanta 20cl', price: 2, emoji: '🥤'},
  { id: 'ice_tea', name: 'Ice Tea Green 33cl', price: 2, emoji: '🥤'},
  { id: 'limonade', name: 'Limonade San Pellegrino 33cl', price: 2, emoji: '🥤'},
]

interface CartItem {
  product: typeof PRODUCTS[0];
  quantity: number;
}

interface OrderFormProps {
  tableNum: number;
}

function OrderForm({ tableNum }: OrderFormProps) { 
  const [cart, setCart] = useState<CartItem[]>([])
  const [name, setName] = useState('') 
  const [done, setDone] = useState(false) 
  const [error, setError] = useState('') 
  const [loading, setLoading] = useState(false) 

  function updateCart(product: typeof PRODUCTS[0], delta: number) {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id)
      if (existingIndex > -1) {
        const newQty = prev[existingIndex].quantity + delta
        if (newQty <= 0) {
          return prev.filter((_, idx) => idx !== existingIndex)
        } else {
          const updated = [...prev]
          updated[existingIndex] = { ...updated[existingIndex], quantity: newQty }
          return updated
        }
      } else if (delta > 0) {
        return [...prev, { product, quantity: 1 }]
      }
      return prev
    })
  }

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)

  async function placeOrder() { 
    if (!name.trim()) { setError('Please enter your name.'); return } 
    if (cart.length === 0) { setError('Your cart is empty.'); return }
    setError('') 
    setLoading(true) 
    
    try {
      const { error: dbErr } = await supabase 
        .from('orders') 
        .insert({ 
          name: name.trim(), 
          table_num: tableNum, 
          quantity: totalItemsCount,
          items: cart.map(i => ({ name: i.product.name, quantity: i.quantity, emoji: i.product.emoji, price: i.product.price }))
        }) 
      
      if (dbErr) { 
        setError('Something went wrong. Please try again.'); 
        return; 
      } 
      setDone(true) 
    } catch (err) {
      setError('Network connection error.');
    } finally {
      setLoading(false) 
    }
  } 

  if (done) return ( 
    <div className="flex flex-col items-center text-center py-20 px-6 max-w-xl mx-auto"> 
      <div className="animate-pop-in w-24 h-24 rounded-full flex items-center justify-center text-5xl mb-6" 
        style={{ background: '#EBF5EF' }}>✅</div> 
      <h2 className="font-display text-3xl md:text-4xl mb-3">Order received!</h2> 
      <p className="text-lg md:text-xl mb-8" style={{ color: 'var(--char-soft)' }}> 
        Preparing your items for <strong style={{ color: 'var(--char)' }}>Table {tableNum}</strong>.<br /> 
        We'll bring them over soon! 
      </p> 
      <button 
        type="button"
        onClick={() => { setDone(false); setCart([]); setName('') }} 
        className="w-full max-w-xs py-4 rounded-2xl font-semibold text-base border transition-all cursor-pointer" 
        style={{ borderColor: 'rgba(44,31,14,0.15)', color: 'var(--char-mid)', background: 'white' }} 
      > 
        + Place another order 
      </button> 
    </div> 
  ) 

  return ( 
    <div className="max-w-md md:max-w-4xl mx-auto px-4 py-6 md:py-[5vh] pb-24"> 
      <div className="flex flex-row justify-between w-full mb-8 mt-4 md:mb-[5vh] md:mt-[5vh] md:items-center">
        <div className="inline-flex h-fit whitespace-nowrap shrink-0 items-center order-2 gap-2 px-4 py-2 rounded-full text-base font-semibold" 
          style={{ background: 'var(--toast-light)', color: 'var(--toast-dark)', border: '1px solid rgba(200,136,42,0.3)' }}> 
          <span className="animate-pulse-dot w-2 h-2 rounded-full" style={{ background: 'var(--toast)' }} /> 
          Table {tableNum}  
        </div> 

        <h1 className="font-display text-3xl md:text-5xl leading-tight">
          What would you like?
        </h1> 
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-xl">Menu</h2>
          {PRODUCTS.map(product => {
            const cartItem = cart.find(i => i.product.id === product.id)
            const qty = cartItem ? cartItem.quantity : 0

            return (
              <div key={product.id} className="rounded-2xl p-4 border flex items-center justify-between gap-4 bg-white" style={{ borderColor: 'rgba(44,31,14,0.1)', boxShadow: '0 2px 8px rgba(44,31,14,0.04)' }}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{product.emoji}</span>
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-xs" style={{ color: 'var(--char-soft)' }}>{product.price.toFixed(2)}€</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {qty > 0 && (
                    <>
                      <button 
                        type="button"
                        onClick={() => updateCart(product, -1)}
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold border cursor-pointer"
                        style={{ background: 'var(--cream)', borderColor: 'rgba(44,31,14,0.15)' }}
                      >−</button>
                      <span className="font-display text-lg w-6 text-center">{qty}</span>
                    </>
                  )}
                  <button 
                    type="button"
                    onClick={() => updateCart(product, 1)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white cursor-pointer"
                    style={{ background: 'var(--toast)' }}
                  >+</button>
                </div>
              </div>
            )
          })}
        </div> 

        <div className="w-full text-left rounded-2xl p-6 border bg-white sticky top-6" style={{ borderColor: 'rgba(44,31,14,0.1)', boxShadow: '0 4px 16px rgba(44,31,14,0.06)' }}>
          <h2 className="font-display text-2xl mb-4">Your Cart</h2>

          {cart.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: 'var(--char-soft)' }}>Your cart is empty.</p>
          ) : (
            <div className="flex flex-col gap-3 mb-6">
              {cart.map(item => (
                <div key={item.product.id} className="flex justify-between items-center text-sm border-b pb-2" style={{ borderColor: 'rgba(44,31,14,0.08)' }}>
                  <span>{item.product.emoji} {item.product.name} × <strong>{item.quantity}</strong></span>
                  <span className="font-semibold">{(item.product.price * item.quantity).toFixed(2)}€</span>
                </div>
              ))}
              <div className="flex justify-between items-center font-display text-xl pt-2">
                <span>Total</span>
                <span>{totalPrice.toFixed(2)}€</span>
              </div>
            </div>
          )}

          <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--char-soft)' }}> 
            Your name 
          </label> 
          <input 
            type="text" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            autoComplete="off" 
            className="w-full px-4 py-4 rounded-xl text-lg outline-none transition-all mb-4" 
            style={{ 
              border: error ? '1.5px solid #E24B4A' : '1.5px solid rgba(44,31,14,0.15)', 
              background: 'white', 
              color: 'var(--char)', 
            }} 
          /> 
          {error && <p className="text-sm mb-3" style={{ color: '#E24B4A' }}>{error}</p>} 

          <button 
            type="button"
            onClick={placeOrder} 
            disabled={loading || cart.length === 0} 
            className="w-full py-4 rounded-xl text-xl font-semibold text-white transition-all active:opacity-80 disabled:opacity-40 cursor-pointer" 
            style={{ 
              background: 'var(--toast)', 
              boxShadow: '0 4px 12px rgba(200,136,42,0.3)', 
            }} 
          > 
            {loading ? 'Placing order…' : `Place Order (${totalPrice.toFixed(2)}€)`} 
          </button> 
        </div>
      </div> 
    </div> 
  ) 
} 

function SearchParamsWrapper() {
  const params = useSearchParams() 
  const tableNum = parseInt(params.get('table') ?? '1') 
  return <OrderForm tableNum={tableNum} />
}

export default function OrderPage() { 
  return ( 
    <Suspense fallback={<div className="p-12 text-center text-xl font-semibold" style={{ color: 'var(--char-soft)' }}>Loading menu...</div>}> 
      <SearchParamsWrapper />
    </Suspense> 
  ) 
}