// Generates PNG QR codes for each table and saves them to ./qr-codes/
// Usage: node scripts/generate-qr-files.js
// Requires: npm install qrcode

const QRCode = require('qrcode')
const fs     = require('fs')
const path   = require('path')

const BASE_URL   = process.env.BASE_URL || 'https://your-app.vercel.app/order'
const NUM_TABLES = parseInt(process.env.NUM_TABLES || '10')
const OUT_DIR    = path.join(__dirname, '..', 'qr-codes')

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  console.log(`\nGenerating QR codes for ${NUM_TABLES} tables → ${OUT_DIR}\n`)

  for (let t = 1; t <= NUM_TABLES; t++) {
    const url  = `${BASE_URL}?table=${t}`
    const file = path.join(OUT_DIR, `table-${t}.png`)
    await QRCode.toFile(file, url, {
      width: 400,
      margin: 2,
      color: { dark: '#2C1F0E', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
    console.log(`  ✓ Table ${t.toString().padStart(2,' ')}  →  ${url}`)
  }

  console.log(`\n✅ Done! Print the files in qr-codes/\n`)
}

run().catch(console.error)
