import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { item_id, action } = await request.json()

    if (!item_id || !action) {
      return NextResponse.json(
        { error: 'Missing required fields: item_id, action' },
        { status: 400 }
      )
    }

    if (!['clicked', 'saved', 'skipped'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Must be: clicked, saved, or skipped' },
        { status: 400 }
      )
    }

    // Check if Supabase is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your_supabase_url_here')) {
      // Mock feedback handling when Supabase is not configured
      console.log(`Mock feedback: ${action} on item ${item_id}`)
      return NextResponse.json({ success: true, mock: true })
    }

    // Record the feedback
    const { error: feedbackError } = await supabase
      .from('user_feedback')
      .insert({
        item_id,
        action
      })

    if (feedbackError) {
      console.error('Error recording feedback:', feedbackError)
      return NextResponse.json(
        { error: 'Failed to record feedback' },
        { status: 500 }
      )
    }

    // Update engagement count for related preferences
    // This is a simplified approach - in production you'd want more sophisticated preference learning
    if (action === 'clicked' || action === 'saved') {
      // Get the classified item to find its channel
      const { data: classifiedItem } = await supabase
        .from('classified_items')
        .select('channel')
        .eq('id', item_id)
        .single()

      if (classifiedItem) {
        // Map channels to preference topics for engagement tracking
        const channelToTopics: { [key: string]: string[] } = {
          implementation: [
            'agentic IDE development',
            'code automation & AI assistants',
            'TypeScript tooling & frameworks',
            'developer experience & productivity',
            'Monaco/VS Code extension development',
            'LLM APIs & prompt engineering',
            'web automation & testing frameworks'
          ],
          intelligence: [
            'AI research & breakthroughs',
            'machine learning & AI tools',
            'agentic IDE development',
            'code automation & AI assistants'
          ],
          impact: [
            'startup/SaaS business models',
            'developer experience & productivity',
            'software architecture & design'
          ]
        }

        const topics = channelToTopics[classifiedItem.channel] || []
        
        // Update engagement counts for related topics
        for (const topic of topics) {
          await supabase
            .from('user_preferences')
            .update({
              engagement_count: supabase.raw('engagement_count + 1')
            })
            .eq('topic', topic)
        }
      }
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error in feedback API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
