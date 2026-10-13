'use client'

import { useState, useRef, useEffect } from 'react'

declare global { interface Window { QRCode: any } }

export default function QRPage() {
  const [baseUrl, setBaseUrl] = useState('https://food-mahjong.vercel.app/order')
  const [from, setFrom]       = useState(1)
  const [to,   setTo]         = useState(8)
  const [generated, setGenerated] = useState(false)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.QRCode) {
      const s = document.createElement('script')
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
      document.head.appendChild(s)
    }
  }, [])

  function generate() {
    if (!gridRef.current || !window.QRCode) return
    gridRef.current.innerHTML = ''
    for (let t = from; t <= Math.min(to, from + 29); t++) {
      const url = `${baseUrl}?table=${t}`
      const item = document.createElement('div')
      item.style.cssText = 'background:white;border-radius:16px;border:1px solid rgba(44,31,14,0.1);padding:16px 12px;text-align:center;box-shadow:0 2px 8px rgba(44,31,14,0.06);'
      const canvas = document.createElement('div')
      canvas.style.cssText = 'display:flex;justify-content:center;'
      item.appendChild(canvas)
      const tagline = document.createElement('p')
      tagline.textContent = '🍙 Order your onigiris here!'
      tagline.style.cssText = "font-family:'DM Sans',sans-serif;font-size:11px;color:#9C7E5A;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;"
      item.insertBefore(tagline, canvas)

      const label = document.createElement('p')
      label.textContent = 'Table ' + t
      label.style.cssText = "font-family:'Playfair Display',serif;font-size:16px;color:#2C1F0E;margin-top:10px;"
      item.appendChild(label)
      const urlEl = document.createElement('p')
      urlEl.textContent = '?table=' + t
      urlEl.style.cssText = 'font-size:10px;color:#9C7E5A;margin-top:4px;word-break:break-all;'
      item.appendChild(urlEl)
      gridRef.current.appendChild(item)
      new window.QRCode(canvas, { text: url, width: 120, height: 120, colorDark: '#2C1F0E', colorLight: '#FFFFFF', correctLevel: 2 })
    }
    setGenerated(true)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-20">
      <h1 className="font-display text-3xl mb-2">QR Code Generator</h1>
      <p className="text-sm mb-8" style={{ color: 'var(--char-soft)' }}>
        Generate print-ready QR codes for each table. Each one links directly to the ordering page.
      </p>

      <div className="rounded-2xl p-6 border mb-8 flex flex-col gap-5" style={{ background: 'white', borderColor: 'rgba(44,31,14,0.1)' }}>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--char-soft)' }}>Base URL</label>
          <input type="text" value={baseUrl} onChange={e => setBaseUrl(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-sm outline-none"
            style={{ border: '1.5px solid rgba(44,31,14,0.15)', fontFamily: 'DM Sans, sans-serif', color: 'var(--char)' }} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--char-soft)' }}>From table</label>
            <input type="number" value={from} min={1} onChange={e => setFrom(parseInt(e.target.value)||1)}
              className="w-full px-4 py-3 rounded-xl text-base outline-none"
              style={{ border: '1.5px solid rgba(44,31,14,0.15)', fontFamily: 'DM Sans, sans-serif' }} />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--char-soft)' }}>To table</label>
            <input type="number" value={to} min={1} onChange={e => setTo(parseInt(e.target.value)||1)}
              className="w-full px-4 py-3 rounded-xl text-base outline-none"
              style={{ border: '1.5px solid rgba(44,31,14,0.15)', fontFamily: 'DM Sans, sans-serif' }} />
          </div>
        </div>
        <button onClick={generate}
          className="py-4 rounded-xl text-base font-semibold text-white"
          style={{ background: 'var(--toast)', border: 'none', fontFamily: 'DM Sans, sans-serif', cursor: 'pointer' }}>
          Generate QR Codes
        </button>
      </div>

      {generated && (
        <p className="text-sm mb-4" style={{ color: 'var(--char-soft)' }}>
          💡 Right-click any code to save it, or use <strong>File → Print</strong> to print all of them at once.
        </p>
      )}

      <div ref={gridRef} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '14px' }} />
    </div>
  )
}
