// src/lib/supabase.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Ensure environment variables are typed correctly
const supabaseUrl: string = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey: string = import.meta.env.VITE_SUPABASE_ANON_KEY as string

// Create Supabase client with explicit type
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey)
