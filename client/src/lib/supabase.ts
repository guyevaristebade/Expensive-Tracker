import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY

/** null quand les variables manquent : l'app reste utilisable en essai local. */
export const supabase: SupabaseClient | null =
    url && key ? createClient(url, key) : null
