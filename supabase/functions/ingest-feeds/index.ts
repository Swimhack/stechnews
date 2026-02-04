import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Parser from 'https://esm.sh/rss-parser@3.13.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RSSFeed {
  url: string
  source: string
  maxItems?: number
}

const FEEDS: RSSFeed[] = [
  // TLDR feeds — take all items
  { url: 'https://tldr.tech/rss', source: 'TLDR Tech' },
  { url: 'https://tldr.tech/ai/rss', source: 'TLDR AI' },
  { url: 'https://tldr.tech/webdev/rss', source: 'TLDR Web Dev' },
  // Google News feeds — capped per query
  { url: 'https://news.google.com/rss/search?q=artificial+intelligence+developer+tools&hl=en-US&gl=US&ceid=US:en', source: 'Google News AI Dev Tools', maxItems: 10 },
  { url: 'https://news.google.com/rss/search?q=javascript+typescript+web+development&hl=en-US&gl=US&ceid=US:en', source: 'Google News JS/TS', maxItems: 8 },
  { url: 'https://news.google.com/rss/search?q=supabase+OR+nextjs+OR+tailwind&hl=en-US&gl=US&ceid=US:en', source: 'Google News Stack', maxItems: 8 },
  { url: 'https://news.google.com/rss/search?q=SaaS+startup+technology&hl=en-US&gl=US&ceid=US:en', source: 'Google News SaaS', maxItems: 6 },
  { url: 'https://news.google.com/rss/search?q=android+mobile+AI+development&hl=en-US&gl=US&ceid=US:en', source: 'Google News Mobile AI', maxItems: 6 },
  { url: 'https://news.google.com/rss/search?q=LLM+API+prompt+engineering&hl=en-US&gl=US&ceid=US:en', source: 'Google News LLM', maxItems: 8 },
  { url: 'https://news.google.com/rss/search?q=puppeteer+OR+playwright+web+automation&hl=en-US&gl=US&ceid=US:en', source: 'Google News Automation', maxItems: 6 },
]

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const parser = new Parser()
    const allItems = []

    // Fetch and parse all RSS feeds
    for (const feed of FEEDS) {
      try {
        console.log(`Fetching feed: ${feed.source}`)
        const feedData = await parser.parseURL(feed.url)
        
        if (feedData.items) {
          const rawItems = feed.maxItems ? feedData.items.slice(0, feed.maxItems) : feedData.items
          const items = rawItems.map(item => ({
            title: item.title || 'Untitled',
            summary: item.contentSnippet || item.description || '',
            url: item.link || '',
            source: feed.source,
            published_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
          }))
          
          allItems.push(...items)
          console.log(`Fetched ${items.length} items from ${feed.source}`)
        }
      } catch (error) {
        console.error(`Error fetching ${feed.source}:`, error)
      }
    }

    console.log(`Total items fetched: ${allItems.length}`)

    // Check for existing items to avoid duplicates
    const urls = allItems.map(item => item.url).filter(url => url)
    const { data: existingItems } = await supabaseClient
      .from('news_items')
      .select('url')
      .in('url', urls)

    const existingUrls = new Set(existingItems?.map(item => item.url) || [])
    const newItems = allItems.filter(item => item.url && !existingUrls.has(item.url))

    console.log(`New items to insert: ${newItems.length}`)

    if (newItems.length > 0) {
      // Insert new items
      const { error: insertError } = await supabaseClient
        .from('news_items')
        .insert(newItems)

      if (insertError) {
        console.error('Error inserting news items:', insertError)
        return new Response(
          JSON.stringify({ error: 'Failed to insert news items' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }

      console.log(`Successfully inserted ${newItems.length} new items`)

      // Trigger classification for new items
      try {
        const { error: classifyError } = await supabaseClient.functions.invoke('classify-items')
        if (classifyError) {
          console.error('Error triggering classification:', classifyError)
        } else {
          console.log('Classification triggered successfully')
        }
      } catch (error) {
        console.error('Error calling classify-items function:', error)
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        newItems: newItems.length,
        totalFetched: allItems.length 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in ingest-feeds function:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
