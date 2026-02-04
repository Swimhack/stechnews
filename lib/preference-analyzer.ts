import { supabaseAdmin, UserPreference } from './supabase'
import { generateEmbedding } from './openai'

export interface ProjectAnalysis {
  topics: string[]
  keywords: string[]
  technologies: string[]
  themes: string[]
}

export async function analyzeProjectContent(content: string): Promise<ProjectAnalysis> {
  // Extract common patterns from project content
  const topics: string[] = []
  const keywords: string[] = []
  const technologies: string[] = []
  const themes: string[] = []

  // Technology detection
  const techPatterns = [
    { pattern: /typescript|tsx?/gi, tech: 'TypeScript' },
    { pattern: /javascript|jsx?/gi, tech: 'JavaScript' },
    { pattern: /react/gi, tech: 'React' },
    { pattern: /next\.?js/gi, tech: 'Next.js' },
    { pattern: /node\.?js/gi, tech: 'Node.js' },
    { pattern: /monaco/gi, tech: 'Monaco Editor' },
    { pattern: /vscode|vs.?code/gi, tech: 'VS Code' },
    { pattern: /openai|gpt/gi, tech: 'OpenAI' },
    { pattern: /supabase/gi, tech: 'Supabase' },
    { pattern: /tailwind/gi, tech: 'Tailwind CSS' },
    { pattern: /typescript|tsx?/gi, tech: 'TypeScript' },
  ]

  techPatterns.forEach(({ pattern, tech }) => {
    if (pattern.test(content)) {
      technologies.push(tech)
    }
  })

  // Topic detection
  const topicPatterns = [
    { pattern: /agentic|agent/gi, topic: 'agentic IDE development' },
    { pattern: /automation|automate/gi, topic: 'code automation & AI assistants' },
    { pattern: /developer.?experience|dev.?experience|dx/gi, topic: 'developer experience & productivity' },
    { pattern: /extension|plugin/gi, topic: 'Monaco/VS Code extension development' },
    { pattern: /api|sdk/gi, topic: 'LLM APIs & prompt engineering' },
    { pattern: /testing|test/gi, topic: 'web automation & testing frameworks' },
    { pattern: /startup|saas|business/gi, topic: 'startup/SaaS business models' },
    { pattern: /ai|artificial.?intelligence|machine.?learning/gi, topic: 'AI research & breakthroughs' },
    { pattern: /framework|library/gi, topic: 'programming languages & frameworks' },
    { pattern: /tool|productivity/gi, topic: 'developer tools & productivity' },
    { pattern: /ml|machine.?learning/gi, topic: 'machine learning & AI tools' },
    { pattern: /architecture|design/gi, topic: 'software architecture & design' },
    { pattern: /cloud|aws|azure|gcp/gi, topic: 'cloud computing & infrastructure' },
    { pattern: /data|analytics/gi, topic: 'data science & analytics' },
    { pattern: /security|privacy/gi, topic: 'cybersecurity & privacy' },
    { pattern: /mobile|ios|android/gi, topic: 'mobile development' },
    { pattern: /game|gaming/gi, topic: 'game development' },
    { pattern: /blockchain|crypto/gi, topic: 'blockchain & crypto' },
    { pattern: /open.?source|oss/gi, topic: 'open source & community' },
  ]

  topicPatterns.forEach(({ pattern, topic }) => {
    if (pattern.test(content)) {
      topics.push(topic)
    }
  })

  // Extract keywords (simple approach)
  const words = content.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3)
    .filter(word => !['this', 'that', 'with', 'from', 'they', 'have', 'been', 'were', 'said', 'each', 'which', 'their', 'time', 'will', 'about', 'there', 'could', 'other', 'after', 'first', 'well', 'also', 'where', 'much', 'some', 'very', 'when', 'here', 'just', 'into', 'over', 'think', 'back', 'then', 'two', 'more', 'these', 'want', 'way', 'look', 'first', 'new', 'because', 'any', 'these', 'give', 'day', 'most', 'us'].includes(word))

  // Count word frequency and get top keywords
  const wordCount: { [key: string]: number } = {}
  words.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1
  })

  keywords.push(...Object.entries(wordCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 20)
    .map(([word]) => word))

  // Extract themes based on content analysis
  if (content.includes('IDE') || content.includes('editor')) {
    themes.push('IDE development')
  }
  if (content.includes('automation') || content.includes('script')) {
    themes.push('automation')
  }
  if (content.includes('AI') || content.includes('machine learning')) {
    themes.push('AI integration')
  }
  if (content.includes('developer') || content.includes('programmer')) {
    themes.push('developer tools')
  }
  if (content.includes('productivity') || content.includes('efficiency')) {
    themes.push('productivity')
  }

  return {
    topics: [...new Set(topics)],
    keywords: [...new Set(keywords)],
    technologies: [...new Set(technologies)],
    themes: [...new Set(themes)]
  }
}

export async function updateUserPreferencesFromProjects(projectContents: string[]): Promise<void> {
  console.log('Analyzing project content to update user preferences...')
  
  // Analyze all project content
  const allAnalyses = await Promise.all(
    projectContents.map(content => analyzeProjectContent(content))
  )

  // Aggregate topics and their frequencies
  const topicFrequency: { [key: string]: number } = {}
  allAnalyses.forEach(analysis => {
    analysis.topics.forEach(topic => {
      topicFrequency[topic] = (topicFrequency[topic] || 0) + 1
    })
  })

  // Get current preferences
  const { data: currentPreferences, error } = await supabaseAdmin
    .from('user_preferences')
    .select('*')

  if (error) {
    console.error('Error fetching current preferences:', error)
    return
  }

  // Update weights based on project analysis
  const updates = Object.entries(topicFrequency).map(([topic, frequency]) => {
    const currentPref = currentPreferences?.find(p => p.topic === topic)
    const baseWeight = currentPref?.weight || 1.0
    const frequencyBoost = Math.min(frequency * 0.5, 3.0) // Cap the boost
    const newWeight = Math.min(baseWeight + frequencyBoost, 15.0) // Cap at 15

    return {
      topic,
      weight: newWeight,
      engagement_count: (currentPref?.engagement_count || 0) + frequency
    }
  })

  // Update preferences in database
  for (const update of updates) {
    const { error: updateError } = await supabaseAdmin
      .from('user_preferences')
      .upsert(update, { onConflict: 'topic' })

    if (updateError) {
      console.error(`Error updating preference for ${update.topic}:`, updateError)
    } else {
      console.log(`Updated preference: ${update.topic} -> weight ${update.weight}`)
    }
  }

  console.log('User preferences updated from project analysis')
}

export async function getInitialPreferences(): Promise<UserPreference[]> {
  const { data, error } = await supabaseAdmin
    .from('user_preferences')
    .select('*')
    .order('weight', { ascending: false })

  if (error) {
    console.error('Error fetching initial preferences:', error)
    return []
  }

  return data || []
}
