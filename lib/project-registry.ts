export interface ActiveProject {
  id: string
  name: string
  description: string
  techStack: string[]
  color: string
}

export const ACTIVE_PROJECTS: ActiveProject[] = [
  {
    id: 'devdigest',
    name: 'DevDigest',
    description: 'AI-powered developer news aggregation and summarization',
    techStack: ['Node.js', 'Anthropic SDK', 'rss-parser', 'cheerio'],
    color: 'purple',
  },
  {
    id: 'benchonly',
    name: 'BenchOnly',
    description: 'Membership platform with payment integration',
    techStack: ['PHP', 'Stripe', 'Supabase', 'Vite'],
    color: 'blue',
  },
  {
    id: 'snapapi',
    name: 'SnapAPI',
    description: 'Screenshot-as-a-service API with browser automation',
    techStack: ['Next.js 14', 'Puppeteer', 'Supabase', 'Stripe', 'Upstash Redis', 'Docker', 'Fly.io'],
    color: 'orange',
  },
  {
    id: 'localfreshpreps',
    name: 'LocalFreshPreps Admin',
    description: 'Meal prep service admin panel',
    techStack: ['PHP 8', 'MySQL 8', 'MVC'],
    color: 'green',
  },
  {
    id: 'ccpm',
    name: 'CCPM',
    description: 'Claude-powered project management via GitHub Issues',
    techStack: ['GitHub Issues', 'Claude agents'],
    color: 'slate',
  },
  {
    id: 'lighthouseai',
    name: 'LighthouseAI',
    description: 'On-device AI assistant for Android',
    techStack: ['Android/Java', 'quantized LLM'],
    color: 'yellow',
  },
  {
    id: 'weinmann-portfolio',
    name: 'Weinmann Portfolio',
    description: 'Client portfolio site with scheduling integration',
    techStack: ['PHP', 'Calendly', 'CMS'],
    color: 'pink',
  },
  {
    id: 'ai-news-curator',
    name: 'AI News Curator',
    description: 'This project — AI-curated tech news dashboard',
    techStack: ['Next.js 14', 'Supabase', 'OpenAI GPT-4', 'Tailwind'],
    color: 'cyan',
  },
]

export const PROJECT_MAP = Object.fromEntries(
  ACTIVE_PROJECTS.map(p => [p.id, p])
)

/** Compact representation for LLM prompts (~400 tokens) */
export function getProjectContext(): string {
  return ACTIVE_PROJECTS.map(
    p => `- ${p.id}: ${p.name} (${p.techStack.join(', ')})`
  ).join('\n')
}
