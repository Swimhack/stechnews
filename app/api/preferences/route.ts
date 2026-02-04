import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data: preferences, error } = await supabase
      .from('user_preferences')
      .select('*')
      .order('weight', { ascending: false })

    if (error) {
      console.error('Error fetching preferences:', error)
      return NextResponse.json(
        { error: 'Failed to fetch preferences' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      preferences: preferences || [],
      count: preferences?.length || 0
    })

  } catch (error) {
    console.error('Error in preferences GET API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { topic, weight } = await request.json()

    if (!topic || typeof weight !== 'number') {
      return NextResponse.json(
        { error: 'Missing required fields: topic, weight' },
        { status: 400 }
      )
    }

    if (weight < 0 || weight > 20) {
      return NextResponse.json(
        { error: 'Weight must be between 0 and 20' },
        { status: 400 }
      )
    }

    // Check if Supabase is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your_supabase_url_here')) {
      // Mock response when Supabase is not configured
      console.log(`Mock preference update: ${topic} -> ${weight}`)
      return NextResponse.json({ 
        success: true, 
        topic, 
        weight,
        mock: true 
      })
    }

    const { error: upsertError } = await supabase
      .from('user_preferences')
      .upsert({
        topic,
        weight,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'topic'
      })

    if (upsertError) {
      console.error('Error updating preference:', upsertError)
      return NextResponse.json(
        { error: 'Failed to update preference' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      topic, 
      weight 
    })

  } catch (error) {
    console.error('Error in preferences POST API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
