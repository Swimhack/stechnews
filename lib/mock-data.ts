import { ClassifiedItem, NewsItem } from './supabase'

export const mockNewsItems: NewsItem[] = [
  {
    id: '1',
    title: 'OpenAI Releases GPT-4 Turbo with 128K Context Window',
    summary: 'OpenAI has released GPT-4 Turbo with a massive 128K context window, enabling developers to process much larger documents and maintain longer conversations. The new model also features improved instruction following and reduced costs.',
    url: 'https://openai.com/blog/gpt-4-turbo',
    source: 'TLDR AI',
    published_at: new Date().toISOString(),
    embedding: null,
    processed: true,
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    title: 'TypeScript 5.3 Released with Improved Performance',
    summary: 'Microsoft has released TypeScript 5.3 with significant performance improvements, better error messages, and enhanced support for decorators. The update also includes better inference for template literal types.',
    url: 'https://devblogs.microsoft.com/typescript/announcing-typescript-5-3/',
    source: 'TLDR Web Dev',
    published_at: new Date().toISOString(),
    embedding: null,
    processed: true,
    created_at: new Date().toISOString()
  },
  {
    id: '3',
    title: 'VS Code 1.85 Introduces AI-Powered Code Suggestions',
    summary: 'Visual Studio Code 1.85 brings AI-powered code suggestions directly into the editor, with support for GitHub Copilot integration and improved IntelliSense. The update also includes better debugging tools and performance optimizations.',
    url: 'https://code.visualstudio.com/updates/v1_85',
    source: 'TLDR Tech',
    published_at: new Date().toISOString(),
    embedding: null,
    processed: true,
    created_at: new Date().toISOString()
  },
  {
    id: '4',
    title: 'Next.js 14.1 Adds Improved Developer Experience',
    summary: 'Next.js 14.1 introduces better error handling, improved build performance, and enhanced TypeScript support. The update also includes better debugging tools and optimized bundle splitting.',
    url: 'https://nextjs.org/blog/next-14-1',
    source: 'TLDR Web Dev',
    published_at: new Date().toISOString(),
    embedding: null,
    processed: true,
    created_at: new Date().toISOString()
  },
  {
    id: '5',
    title: 'Anthropic Raises $4B Series C for AI Development',
    summary: 'Anthropic has raised $4 billion in Series C funding to accelerate AI development and safety research. The company plans to expand its team and invest in new AI capabilities while maintaining focus on AI safety.',
    url: 'https://www.anthropic.com/news/anthropic-series-c',
    source: 'TLDR Tech',
    published_at: new Date().toISOString(),
    embedding: null,
    processed: true,
    created_at: new Date().toISOString()
  },
  {
    id: '6',
    title: 'Monaco Editor 0.45 Adds Better Language Support',
    summary: 'Monaco Editor 0.45 introduces improved language support for TypeScript, JavaScript, and Python, along with better syntax highlighting and IntelliSense. The update also includes performance improvements and bug fixes.',
    url: 'https://github.com/microsoft/monaco-editor/releases/tag/v0.45.0',
    source: 'TLDR Web Dev',
    published_at: new Date().toISOString(),
    embedding: null,
    processed: true,
    created_at: new Date().toISOString()
  }
]

// Function to generate fresh mock data with different content
export const generateFreshMockData = (): (ClassifiedItem & { news_item?: NewsItem })[] => {
  const timestamp = new Date().toISOString()
  const randomId = Math.random().toString(36).substr(2, 9)
  
  return [
  {
    id: '1',
    news_item_id: '1',
    channel: 'intelligence',
    summary: 'OpenAI releases GPT-4 Turbo with 128K context window - perfect for your agentic IDE tools and AI-assisted coding workflows. The improved instruction following will enhance your automation frameworks.',
    relevance_score: 95,
    is_actionable: true,
    applicable_project: 'ai-news-curator',
    action_summary: 'Switch classify-items from gpt-4 to gpt-4-turbo for 3x cheaper classification with 128K context',
    action_type: 'optimize',
    created_at: new Date().toISOString(),
    news_item: mockNewsItems[0]
  },
  {
    id: '2',
    news_item_id: '2',
    channel: 'implementation',
    summary: 'TypeScript 5.3 performance improvements will directly benefit your EzEdit and BenchOnly projects. The enhanced decorator support and better inference are perfect for your development frameworks.',
    relevance_score: 88,
    is_actionable: true,
    applicable_project: 'snapapi',
    action_summary: 'Upgrade TypeScript to 5.3 in SnapAPI for faster builds and better type inference',
    action_type: 'upgrade',
    created_at: new Date().toISOString(),
    news_item: mockNewsItems[1]
  },
  {
    id: '3',
    news_item_id: '3',
    channel: 'implementation',
    summary: 'VS Code 1.85 AI-powered suggestions align perfectly with your agentic IDE development work. The GitHub Copilot integration will enhance your developer experience tools.',
    relevance_score: 92,
    is_actionable: false,
    applicable_project: null,
    action_summary: null,
    action_type: null,
    created_at: new Date().toISOString(),
    news_item: mockNewsItems[2]
  },
  {
    id: '4',
    news_item_id: '4',
    channel: 'implementation',
    summary: 'Next.js 14.1 improvements will benefit your web development projects and AI News Curator app. The enhanced TypeScript support and build performance are directly relevant to your tech stack.',
    relevance_score: 85,
    is_actionable: true,
    applicable_project: 'ai-news-curator',
    action_summary: 'Upgrade Next.js from 14.0.4 to 14.1 for improved error handling and build performance',
    action_type: 'upgrade',
    created_at: new Date().toISOString(),
    news_item: mockNewsItems[3]
  },
  {
    id: '5',
    news_item_id: '5',
    channel: 'impact',
    summary: 'Anthropic\'s $4B funding round signals continued growth in AI development. This impacts the broader AI tooling ecosystem that your agentic engineering work depends on.',
    relevance_score: 75,
    is_actionable: false,
    applicable_project: null,
    action_summary: null,
    action_type: null,
    created_at: new Date().toISOString(),
    news_item: mockNewsItems[4]
  },
  {
    id: '6',
    news_item_id: '6',
    channel: 'implementation',
    summary: 'Monaco Editor 0.45 improvements are directly relevant to your EzEdit project. The enhanced TypeScript support and IntelliSense will improve your IDE extension development.',
    relevance_score: 90,
    is_actionable: false,
    applicable_project: null,
    action_summary: null,
    action_type: null,
    created_at: new Date().toISOString(),
    news_item: mockNewsItems[5]
  },
  {
    id: '7',
    news_item_id: '7',
    channel: 'implementation',
    summary: 'React 19 introduces new concurrent features and improved performance. Perfect for your web development projects and aligns with your TypeScript expertise.',
    relevance_score: 85,
    is_actionable: true,
    applicable_project: 'snapapi',
    action_summary: 'Evaluate React 19 concurrent features for SnapAPI dashboard to improve rendering performance',
    action_type: 'learn',
    created_at: new Date().toISOString(),
    news_item: {
      id: '7',
      title: 'React 19 Beta Released with Concurrent Features',
      summary: 'React 19 beta introduces new concurrent rendering features, improved performance, and better TypeScript support.',
      url: 'https://react.dev/blog/2024/04/25/react-19',
      source: 'TLDR Web Dev',
      published_at: new Date().toISOString(),
      embedding: null,
      processed: true,
      created_at: new Date().toISOString()
    }
  },
  {
    id: '8',
    news_item_id: '8',
    channel: 'intelligence',
    summary: 'New research shows significant improvements in code generation AI models. This directly impacts your agentic IDE development work.',
    relevance_score: 88,
    is_actionable: false,
    applicable_project: null,
    action_summary: null,
    action_type: null,
    created_at: new Date().toISOString(),
    news_item: {
      id: '8',
      title: 'Code Generation AI Models Show 40% Improvement',
      summary: 'Latest research demonstrates significant improvements in AI code generation capabilities, with better understanding of complex programming patterns.',
      url: 'https://example.com/ai-code-generation',
      source: 'TLDR AI',
      published_at: new Date().toISOString(),
      embedding: null,
      processed: true,
      created_at: new Date().toISOString()
    }
  }
  ]
}

export const mockClassifiedItems: (ClassifiedItem & { news_item?: NewsItem })[] = generateFreshMockData()
