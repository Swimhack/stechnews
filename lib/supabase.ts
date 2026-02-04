import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side client with service role key for admin operations
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key',
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

// Database types
export interface NewsItem {
  id: string
  title: string
  summary: string | null
  url: string
  source: string
  published_at: string
  embedding: number[] | null
  processed: boolean
  created_at: string
}

export interface ClassifiedItem {
  id: string
  news_item_id: string
  channel: 'implementation' | 'intelligence' | 'impact'
  summary: string
  relevance_score: number
  is_actionable: boolean
  applicable_project: string | null
  action_summary: string | null
  action_type: 'integrate' | 'upgrade' | 'optimize' | 'learn' | 'configure' | 'migrate' | null
  created_at: string
  news_item?: NewsItem
}

export interface UserPreference {
  id: string
  topic: string
  weight: number
  engagement_count: number
  created_at: string
  updated_at: string
}

export interface UserFeedback {
  id: string
  item_id: string
  action: 'clicked' | 'saved' | 'skipped'
  created_at: string
}
