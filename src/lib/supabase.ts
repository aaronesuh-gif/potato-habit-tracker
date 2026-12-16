import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabaseConfigured = Boolean(url && key && !url.includes('your-project'))

export const supabase = createClient(
  supabaseConfigured ? url! : 'http://localhost:54321',
  supabaseConfigured ? key! : 'placeholder-key',
)
