#!/usr/bin/env tsx

/**
 * Setup script to initialize user preferences based on project analysis
 * Run with: npx tsx scripts/setup-preferences.ts
 */

import { updateUserPreferencesFromProjects, getInitialPreferences } from '../lib/preference-analyzer'

// Sample project content for analysis
// In a real scenario, you would scan actual project directories
const sampleProjectContents = [
  `
# EzEdit - Agentic IDE Tool

A powerful IDE extension that integrates AI assistance for code editing and automation.
Built with TypeScript, Monaco Editor, and OpenAI API.

## Features
- AI-powered code suggestions
- Automated refactoring
- Developer productivity tools
- VS Code extension support
- Real-time collaboration

## Tech Stack
- TypeScript
- Monaco Editor
- OpenAI GPT-4
- VS Code Extension API
- WebSocket for real-time updates
  `,
  `
# BenchOnly - Performance Testing Framework

A comprehensive testing framework for web applications with focus on performance metrics.
Designed for developer experience and automation.

## Key Features
- Automated performance testing
- CI/CD integration
- Real-time metrics dashboard
- TypeScript support
- Jest integration

## Technologies
- Node.js
- TypeScript
- Jest
- Puppeteer
- WebDriver
  `,
  `
# AI News Curator

Personalized news curation system using AI to filter and classify tech news.
Built with Next.js, Supabase, and OpenAI.

## Architecture
- Next.js frontend
- Supabase backend with vector search
- OpenAI GPT-4 for classification
- RSS feed ingestion
- Real-time updates

## Tech Stack
- Next.js 14
- TypeScript
- Supabase
- OpenAI API
- Tailwind CSS
  `
]

async function main() {
  console.log('🚀 Setting up AI News Curator preferences...')
  
  try {
    // Analyze project content and update preferences
    await updateUserPreferencesFromProjects(sampleProjectContents)
    
    // Display current preferences
    const preferences = await getInitialPreferences()
    
    console.log('\n📊 Current user preferences:')
    console.log('=' .repeat(50))
    
    preferences.forEach((pref, index) => {
      const stars = '★'.repeat(Math.min(Math.floor(pref.weight / 2), 5))
      const spaces = ' '.repeat(5 - Math.min(Math.floor(pref.weight / 2), 5))
      console.log(`${(index + 1).toString().padStart(2)}. ${pref.topic.padEnd(35)} ${stars}${spaces} (${pref.weight})`)
    })
    
    console.log('\n✅ Preferences setup complete!')
    console.log('\nNext steps:')
    console.log('1. Set up your environment variables in .env.local')
    console.log('2. Start Supabase: npm run supabase:start')
    console.log('3. Run migrations: npm run supabase:db:push')
    console.log('4. Deploy Edge Functions: npm run supabase:functions:deploy')
    console.log('5. Start the app: npm run dev')
    
  } catch (error) {
    console.error('❌ Error setting up preferences:', error)
    process.exit(1)
  }
}

if (require.main === module) {
  main()
}
