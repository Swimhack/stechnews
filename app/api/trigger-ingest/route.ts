import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST() {
  try {
    // Trigger the ingest-feeds function
    const { data, error } = await supabase.functions.invoke('ingest-feeds')

    if (error) {
      console.error('Error triggering ingest:', error)
      return NextResponse.json(
        { error: 'Failed to trigger ingestion' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: data
    })

  } catch (error) {
    console.error('Error in trigger-ingest API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
