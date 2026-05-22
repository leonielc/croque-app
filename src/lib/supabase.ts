import { createClient } from '@supabase/supabase-js'

export type Order = {
  id: string
  name: string
  table_num: number
  quantity: number
  status: 'pending' | 'preparing' | 'delivered'
  archived: boolean
  created_at: string
}

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
