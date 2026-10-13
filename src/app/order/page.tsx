'use client' 

import { useState } from 'react' 
import { useSearchParams } from 'next/navigation' 
import { supabase } from '@/lib/supabase' 
import { Suspense } from 'react' 

// Définition des articles disponibles
const PRODUCTS = [
  { id: 'onigiri', name: 'Onigiri', price: '2€', emoji: '🍙', desc: 'Tuna-mayo onigiri 🍙', maxQty: 4 },
  { id: 'iced_tea', name: 'Thé glacé maison', price: '3.50€', emoji: '🧊', desc: 'Thé vert infusé au yuzu', maxQty: 5 },
  { id: 'soda', name: 'Ramune (Limonade japonaise)', price: '3€', emoji: '🍾', desc: 'Goût original', maxQty: 5 },
  { id: 'water', name: 'Eau plate / gazeuse', price: '2€', emoji: '💧', desc: '50cl', maxQty: 5 },
]

interface OrderFormProps {
  tableNum: number;
}

function OrderForm({ tableNum }: OrderFormProps) { 
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0])
  const [name, setName] = useState('') 
  const [qty, setQty] = useState(1) 
  const [done, setDone] = useState(false) 
  const [error, setError] = useState('') 
  const [loading, setLoading] = useState(false) 

  async function placeOrder() { 
    if (!name.trim()) { setError('Please enter your name.'); return } 
    setError('') 
    setLoading(true) 
    
    try {
      // On stocke le nom de l'article commandé dans le champ ou on adapte selon ta base de données
      const { error: dbErr } = await supabase 
        .from('orders') 
        .insert({ 
          name: name.trim(), 
          table_num: tableNum, 
          quantity: qty,
          // Si ta table Supabase a une colonne pour l'item/produit, décommente la ligne ci-dessous :
          // item: selectedProduct.name 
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
      <h2 className="font-display text-3xl md:text-4xl mb-3">Commande reçue !</h2> 
      <p className="text-lg md:text-xl mb-8" style={{ color: 'var(--char-soft)' }}> 
        Préparation de votre commande pour la <strong style={{ color: 'var(--char)' }}>Table {tableNum}</strong>.<br /> 
        On vous apporte ça très vite ! 
      </p> 
      <div className="flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-base mb-6" 
        style={{ background: '#EBF5EF', color: '#2E7D5E' }}> 
        {selectedProduct.emoji} {qty} {selectedProduct.name}{qty > 1 ? 's' : ''} en route 
      </div> 
      <button 
        type="button"
        onClick={() => { setDone(false); setQty(1); setName('') }} 
        className="w-full max-w-xs py-4 rounded-2xl font-semibold text-base border transition-all" 
        style={{ borderColor: 'rgba(44,31,14,0.15)', color: 'var(--char-mid)', background: 'white' }} 
      > 
        + Passer une autre commande 
      </button> 
    </div> 
  ) 

  return ( 
    <div className="max-w-md md:max-w-4xl mx-auto px-4 py-6 md:py-[5vh] pb-16"> 
      
      {/* En-tête */} 
      <div className="flex flex-row justify-between w-full mb-8 mt-4 md:mb-[5vh] md:mt-[5vh] md:items-center">
        <div className="inline-flex h-fit whitespace-nowrap shrink-0 items-center order-2 gap-2 px-4 py-2 rounded-full text-base font-semibold" 
          style={{ background: 'var(--toast-light)', color: 'var(--toast-dark)', border: '1px solid rgba(200,136,42,0.3)' }}> 
          <span className="animate-pulse-dot w-2 h-2 rounded-full" style={{ background: 'var(--toast)' }} /> 
          Table {tableNum}  
        </div> 

        <h1 className="font-display text-3xl md:text-5xl leading-tight">
          Qu'est-ce qui vous ferait plaisir ?
        </h1> 
      </div>

      {/* Sélecteur de produits (onglets ou cartes de choix) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {PRODUCTS.map(p => {
          const isSelected = selectedProduct.id === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => { setSelectedProduct(p); setQty(1); }}
              className="p-4 rounded-2xl border text-left transition-all flex flex-col justify-between"
              style={{
                background: isSelected ? 'var(--toast-light)' : 'white',
                borderColor: isSelected ? 'var(--toast)' : 'rgba(44,31,14,0.1)',
                boxShadow: '0 2px 8px rgba(44,31,14,0.04)',
                cursor: 'pointer'
              }}
            >
              <span className="text-3xl mb-2">{p.emoji}</span>
              <div>
                <p className="font-semibold text-sm md:text-base">{p.name}</p>
                <p className="text-xs" style={{ color: 'var(--char-soft)' }}>{p.price}</p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Grille principale */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        {/* Colonne de gauche : Carte de l'article sélectionné & Quantité */} 
        <div className="w-full rounded-2xl p-6 border" style={{ background: 'white', borderColor: 'rgba(44,31,14,0.1)', boxShadow: '0 2px 12px rgba(44,31,14,0.07)' }}> 
          <div className="flex items-center gap-4 mb-6"> 
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0" 
              style={{ background: 'var(--toast-light)' }}>{selectedProduct.emoji}</div> 
            <div className="text-left"> 
              <p className="font-display text-2xl">{selectedProduct.name}</p> 
              <p className="text-sm md:text-base" style={{ color: 'var(--char-soft)' }}>{selectedProduct.price}</p>
              <p className="text-sm" style={{ color: 'var(--char-soft)' }}>{selectedProduct.desc}</p> 
            </div> 
          </div> 
          
          {/* Contrôle de quantité */} 
          <div className="flex items-center justify-between p-2 rounded-2xl" style={{ background: 'var(--cream)' }}> 
            <button 
              type="button"
              onClick={() => setQty(q => Math.max(1, q - 1))} 
              disabled={qty <= 1} 
              className="order-button w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-all active:opacity-60 disabled:opacity-30 select-none cursor-pointer" 
            > 
              − 
            </button> 
            <span className="font-display text-4xl leading-none select-none" style={{ minWidth: 60, textAlign: 'center' }}> 
              {qty} 
            </span> 
            <button 
              type="button"
              onClick={() => setQty(q => Math.min(selectedProduct.maxQty, q + 1))} 
              disabled={qty >= selectedProduct.maxQty} 
              className="order-button w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-all active:opacity-60 disabled:opacity-30 select-none cursor-pointer" 
            > 
              + 
            </button> 
          </div> 
        </div> 

        {/* Colonne de droite : Nom & Validation */} 
        <div className="w-full text-left">
          <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--char-soft)' }}> 
            Votre prénom 
          </label> 
          <input 
            type="text" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && placeOrder()} 
            placeholder="ex: Marie" 
            autoComplete="off" 
            name="customer-name-field"
            className="w-full px-5 py-5 rounded-2xl text-2xl outline-none transition-all" 
            style={{ 
              border: error ? '1.5px solid #E24B4A' : '1.5px solid rgba(44,31,14,0.15)', 
              background: 'white', 
              color: 'var(--char)', 
              fontFamily: 'DM Sans, sans-serif', 
              boxShadow: '0 2px 12px rgba(44,31,14,0.07)', 
            }} 
          /> 
          {error && <p className="text-sm mt-2" style={{ color: '#E24B4A' }}>{error}</p>} 

          <button 
            type="button"
            onClick={placeOrder} 
            disabled={loading} 
            className="w-full py-6 md:py-6 rounded-2xl text-2xl md:text-3xl font-semibold text-white mt-6 transition-all active:opacity-80 disabled:opacity-50 select-none" 
            style={{ 
              background: 'var(--toast)', 
              boxShadow: '0 4px 16px rgba(200,136,42,0.35)', 
              fontFamily: 'DM Sans, sans-serif', 
              border: 'none', 
              cursor: loading ? 'not-allowed' : 'pointer', 
            }} 
          > 
            {loading ? 'Validation en cours…' : `✨ Commander (${selectedProduct.price})`} 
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
    <Suspense fallback={<div className="p-12 text-center text-xl font-semibold" style={{ color: 'var(--char-soft)' }}>Chargement du menu...</div>}> 
      <SearchParamsWrapper />
    </Suspense> 
  ) 
}