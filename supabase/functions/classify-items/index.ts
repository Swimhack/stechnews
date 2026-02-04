import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ClassificationResult {
  channel: 'implementation' | 'intelligence' | 'impact'
  summary: string
  relevance_score: number
  reasoning: string
  is_actionable: boolean
  applicable_project: string | null
  action_summary: string | null
  action_type: 'integrate' | 'upgrade' | 'optimize' | 'learn' | 'configure' | 'migrate' | null
}

const PROJECT_CONTEXT = `
James's active projects (use these IDs for applicable_project):
- devdigest: DevDigest (Node.js, Anthropic SDK, rss-parser, cheerio)
- benchonly: BenchOnly (PHP, Stripe, Supabase, Vite)
- snapapi: SnapAPI (Next.js 14, Puppeteer, Supabase, Stripe, Upstash Redis, Docker, Fly.io)
- localfreshpreps: LocalFreshPreps Admin (PHP 8, MySQL 8, MVC)
- ccpm: CCPM (GitHub Issues, Claude agents)
- lighthouseai: LighthouseAI (Android/Java, quantized LLM)
- weinmann-portfolio: Weinmann Portfolio (PHP, Calendly, CMS)
- ai-news-curator: AI News Curator (Next.js 14, Supabase, OpenAI GPT-4, Tailwind)
`.trim()

const VALID_PROJECT_IDS = ['devdigest', 'benchonly', 'snapapi', 'localfreshpreps', 'ccpm', 'lighthouseai', 'weinmann-portfolio', 'ai-news-curator']
const VALID_ACTION_TYPES = ['integrate', 'upgrade', 'optimize', 'learn', 'configure', 'migrate']

async function classifyNewsItem(
  title: string,
  summary: string,
  url: string,
  userPreferences: Array<{ topic: string; weight: number }>
): Promise<ClassificationResult> {
  const preferencesText = userPreferences
    .map(p => `${p.topic}: ${p.weight}`)
    .join(', ')

  const prompt = `
You are an AI news curator for James Strickland, a Technology Strategist focused on agentic engineering, development frameworks, and high-impact tools.

User's interests and weights:
${preferencesText}

${PROJECT_CONTEXT}

Classify this news item into one of three channels, provide a relevance score, and determine if it is ACTIONABLE for a specific project.

CHANNELS:
- implementation: Tools, code, APIs, frameworks, libraries, developer tools, technical tutorials
- intelligence: AI research, new models, reasoning patterns, emerging agentic concepts, ML breakthroughs
- impact: Business models, market trends, adoption strategies, startup news, industry shifts

ACTIONABILITY RULES:
- is_actionable = true ONLY if James can take a specific action TODAY on a specific project above
- "New version of X released" → actionable if James uses X in a project
- "Company raises funding" → NOT actionable
- "General industry trend" → NOT actionable
- applicable_project must be one of the project IDs listed above, or null
- action_summary must be a concrete imperative sentence, e.g. "Upgrade Puppeteer to v22 in SnapAPI for 40% faster screenshots" — NOT "Consider upgrading"
- action_type: integrate (add new tool/lib), upgrade (update existing dep), optimize (improve perf/cost), learn (study new technique), configure (change settings), migrate (move to new approach)

NEWS ITEM:
Title: ${title}
Summary: ${summary}
URL: ${url}

Respond with a JSON object:
{
  "channel": "implementation|intelligence|impact",
  "summary": "2-3 sentence micro-summary highlighting what's most relevant to James",
  "relevance_score": 0-100,
  "reasoning": "Brief explanation of channel and relevance score",
  "is_actionable": true|false,
  "applicable_project": "project-id or null",
  "action_summary": "Concrete one-sentence action or null",
  "action_type": "integrate|upgrade|optimize|learn|configure|migrate or null"
}
`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert news curator specializing in developer tools, AI, and technology strategy. Always respond with valid JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 500
      })
    })

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content
    
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    const result = JSON.parse(content)
    
    // Validate the response
    if (!['implementation', 'intelligence', 'impact'].includes(result.channel)) {
      throw new Error('Invalid channel')
    }
    
    if (typeof result.relevance_score !== 'number' || result.relevance_score < 0 || result.relevance_score > 100) {
      throw new Error('Invalid relevance score')
    }

    // Sanitize actionable fields
    const isActionable = result.is_actionable === true
    const applicableProject = isActionable && VALID_PROJECT_IDS.includes(result.applicable_project)
      ? result.applicable_project
      : null
    const actionType = isActionable && VALID_ACTION_TYPES.includes(result.action_type)
      ? result.action_type
      : null
    const actionSummary = isActionable && typeof result.action_summary === 'string'
      ? result.action_summary
      : null

    return {
      channel: result.channel,
      summary: result.summary,
      relevance_score: Math.round(result.relevance_score),
      reasoning: result.reasoning,
      is_actionable: isActionable && !!applicableProject,
      applicable_project: applicableProject,
      action_summary: actionSummary,
      action_type: actionType,
    }
  } catch (error) {
    console.error('Error classifying news item:', error)

    // Fallback classification
    return {
      channel: 'implementation',
      summary: `${title}: ${summary}`,
      relevance_score: 50,
      reasoning: 'Fallback classification due to API error',
      is_actionable: false,
      applicable_project: null,
      action_summary: null,
      action_type: null,
    }
  }
}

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

    // Get unprocessed news items
    const { data: unprocessedItems, error: fetchError } = await supabaseClient
      .from('news_items')
      .select('*')
      .eq('processed', false)
      .order('published_at', { ascending: false })
      .limit(20) // Process in batches

    if (fetchError) {
      console.error('Error fetching unprocessed items:', fetchError)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch unprocessed items' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!unprocessedItems || unprocessedItems.length === 0) {
      console.log('No unprocessed items found')
      return new Response(
        JSON.stringify({ success: true, processed: 0 }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Processing ${unprocessedItems.length} unprocessed items`)

    // Get user preferences
    const { data: preferences, error: prefsError } = await supabaseClient
      .from('user_preferences')
      .select('topic, weight')
      .order('weight', { ascending: false })

    if (prefsError) {
      console.error('Error fetching user preferences:', prefsError)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch user preferences' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const userPreferences = preferences || []

    // Process each item
    const classifications = []
    for (const item of unprocessedItems) {
      try {
        console.log(`Classifying: ${item.title}`)
        
        const classification = await classifyNewsItem(
          item.title,
          item.summary || '',
          item.url,
          userPreferences
        )

        classifications.push({
          news_item_id: item.id,
          channel: classification.channel,
          summary: classification.summary,
          relevance_score: classification.relevance_score,
          is_actionable: classification.is_actionable,
          applicable_project: classification.applicable_project,
          action_summary: classification.action_summary,
          action_type: classification.action_type,
        })

        // Mark item as processed
        await supabaseClient
          .from('news_items')
          .update({ processed: true })
          .eq('id', item.id)

        console.log(`Classified as ${classification.channel} (score: ${classification.relevance_score})`)

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100))

      } catch (error) {
        console.error(`Error processing item ${item.id}:`, error)
        
        // Mark as processed even if classification failed
        await supabaseClient
          .from('news_items')
          .update({ processed: true })
          .eq('id', item.id)
      }
    }

    // Insert classifications
    if (classifications.length > 0) {
      const { error: insertError } = await supabaseClient
        .from('classified_items')
        .insert(classifications)

      if (insertError) {
        console.error('Error inserting classifications:', insertError)
        return new Response(
          JSON.stringify({ error: 'Failed to insert classifications' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }

      console.log(`Successfully inserted ${classifications.length} classifications`)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: classifications.length 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in classify-items function:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
