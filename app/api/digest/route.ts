import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateFreshMockData } from '@/lib/mock-data'

export async function GET() {
  try {
    // Check if Supabase is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your_supabase_url_here')) {
      // Use mock data when Supabase is not configured
      console.log('Using mock data - Supabase not configured')
          const freshMockData = generateFreshMockData()
          return NextResponse.json({
            items: freshMockData,
            count: freshMockData.length,
            generated_at: new Date().toISOString(),
            mock: true
          })
    }

    // Get today's classified items with their news items
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const { data: items, error } = await supabase
      .from('classified_items')
      .select(`
        *,
        news_item:news_items(*)
      `)
      .gte('created_at', today.toISOString())
      .order('relevance_score', { ascending: false })
      .limit(60) // Get up to 20 per channel

    if (error) {
      console.error('Error fetching digest:', error)
      return NextResponse.json(
        { error: 'Failed to fetch digest' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      items: items || [],
      count: items?.length || 0,
      generated_at: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error in digest API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
