import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
// Add your service role key variable here
const supabaseServiceKey = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY 

// Standard client for everyday operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Privileged client ONLY for admin tasks like user provisioning
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})