import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface ClassificationResult {
  channel: 'implementation' | 'intelligence' | 'impact'
  summary: string
  relevance_score: number
  reasoning: string
}

export async function classifyNewsItem(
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

Classify this news item into one of three channels and provide a relevance score:

CHANNELS:
- implementation: Tools, code, APIs, frameworks, libraries, developer tools, technical tutorials
- intelligence: AI research, new models, reasoning patterns, emerging agentic concepts, ML breakthroughs
- impact: Business models, market trends, adoption strategies, startup news, industry shifts

NEWS ITEM:
Title: ${title}
Summary: ${summary}
URL: ${url}

Respond with a JSON object containing:
{
  "channel": "implementation|intelligence|impact",
  "summary": "2-3 sentence micro-summary highlighting what's most relevant to James",
  "relevance_score": 0-100,
  "reasoning": "Brief explanation of why this fits the channel and relevance score"
}

Focus on James's work with:
- Agentic IDE tools and automation
- TypeScript/JavaScript development
- AI-assisted coding and developer experience
- Monaco editor and VS Code extensions
- LLM APIs and prompt engineering
- Developer productivity tools
`

  try {
    const response = await openai.chat.completions.create({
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

    const content = response.choices[0]?.message?.content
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

    return {
      channel: result.channel,
      summary: result.summary,
      relevance_score: Math.round(result.relevance_score),
      reasoning: result.reasoning
    }
  } catch (error) {
    console.error('Error classifying news item:', error)
    
    // Fallback classification
    return {
      channel: 'implementation',
      summary: `${title}: ${summary}`,
      relevance_score: 50,
      reasoning: 'Fallback classification due to API error'
    }
  }
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-ada-002',
      input: text
    })
    
    return response.data[0].embedding
  } catch (error) {
    console.error('Error generating embedding:', error)
    throw error
  }
}
