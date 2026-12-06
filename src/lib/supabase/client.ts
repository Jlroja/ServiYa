import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database.types'
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './env'

/** Cliente de Supabase para Client Components ("use client"): chat, filtros en vivo, subida de fotos. */
export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
}
