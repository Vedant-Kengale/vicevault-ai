import { createClient } from '@supabase/supabase-js'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

const PLACEHOLDER_URLS = new Set(['', 'https://your-project-ref.supabase.co'])
const PLACEHOLDER_KEYS = new Set(['', 'your-supabase-anon-key'])

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export const isSupabaseConfigured =
  !PLACEHOLDER_URLS.has(rawUrl) &&
  !PLACEHOLDER_KEYS.has(rawAnonKey) &&
  isValidHttpUrl(rawUrl)

export const supabase = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
