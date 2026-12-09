# 🍙 Onigiriichi — Table Ordering App

A mobile-first ordering system for food at mahjong events.

## Quick Start

### 1. Supabase Setup
1. Create a free project at https://app.supabase.com
2. Go to **SQL Editor → New query**, paste & run `supabase/schema.sql`
3. Go to **Database → Publications** and inside `supabase_realtime` tables, toggle ON the `orders` table
4. Copy your **Project URL** and **anon public key** from Settings → API

### 2. Configure Environment
Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
ADMIN_PASSWORD=your_secret_password
```

### 3. Npm setup
```bash
npm install
```
### 4. Run Locally
```bash
npm run dev
```
- Client ordering: http://localhost:3000/order?table=5
- Admin dashboard: http://localhost:3000/admin  (password from .env.local)
- QR code builder: http://localhost:3000/qr

To run the website on your phone, connect it to the local network, and edit `.env.local`. Add :
```
DEV_ORIGIN=new_host_id
```

### 5. Deploy to Vercel
```bash
npx vercel --prod
```
Add the 3 environment variables in Vercel → Project Settings → Environment Variables.

### 6. Generate Print-Ready QR Codes
```bash
BASE_URL=https://your-app.vercel.app/order NUM_TABLES=10 node scripts/generate-qr-files.js
```
PNG files appear in `qr-codes/`. Print and laminate for each table.

## Routes
| Route | Who uses it |
|-------|-------------|
| `/order?table=N` | Customers (via QR code) |
| `/admin` | Kitchen / bar staff |
| `/qr` | You (to generate codes) |
| `/login` | Admin login |

## Stack
- **Next.js 14** (App Router)
- **Supabase** (PostgreSQL + Realtime)
- **Tailwind CSS**
- **Vercel** (hosting)
- 
## License
This project is licensed under the [GNU General Public License v3.0](LICENSE).

<p align="right" style="font-style:italic;">
Made with Claude Sonnet
</p>
