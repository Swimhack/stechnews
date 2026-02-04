import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

interface ChatRequest {
  message: string
  recentItems: any[]
  conversationHistory: any[]
}

export async function POST(request: NextRequest) {
  try {
    const { message, recentItems, conversationHistory }: ChatRequest = await request.json()

    // Check if Supabase is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your_supabase_url_here')) {
      // Use mock data when Supabase is not configured
      return handleMockChatbot(message, recentItems, conversationHistory)
    }

    // Get current user preferences
    const { data: preferences } = await supabase
      .from('user_preferences')
      .select('*')
      .order('weight', { ascending: false })

    // Get recent feedback patterns
    const { data: recentFeedback } = await supabase
      .from('user_feedback')
      .select(`
        *,
        classified_item:classified_items(channel, relevance_score)
      `)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()) // Last 7 days
      .order('created_at', { ascending: false })
      .limit(20)

    // Build context for the AI
    const context = {
      userPreferences: preferences || [],
      recentItems: recentItems.map(item => ({
        title: item.news_item?.title,
        channel: item.channel,
        relevance_score: item.relevance_score,
        summary: item.summary
      })),
      recentFeedback: recentFeedback || [],
      conversationHistory: conversationHistory.slice(-5) // Last 5 messages
    }

    const systemPrompt = `
You are an AI News Curator assistant for James Strickland, a Technology Strategist at Strickland Technology. Your role is to help fine-tune his news curation preferences through conversation.

CURRENT PREFERENCES:
${context.userPreferences.map(p => `- ${p.topic}: ${p.weight}`).join('\n')}

RECENT NEWS ITEMS:
${context.recentItems.map(item => `- ${item.title} (${item.channel}, score: ${item.relevance_score})`).join('\n')}

RECENT FEEDBACK PATTERNS:
${context.recentFeedback.map(f => `- ${f.action} on ${f.classified_item?.channel} item`).join('\n')}

Your capabilities:
1. Explain why specific news items were selected
2. Suggest new topics based on user interests
3. Adjust preference weights based on feedback
4. Analyze trends in the user's news consumption
5. Provide insights about the curation algorithm

When the user asks to:
- "Add [topic]" or "I'm interested in [topic]" → Update preferences with weight 8.0
- "Remove [topic]" or "Less [topic]" → Reduce weight by 2.0 (minimum 1.0)
- "More [topic]" or "Increase [topic]" → Increase weight by 2.0 (maximum 15.0)
- "Why was [item] selected?" → Explain the reasoning
- "Show my preferences" → List current preferences
- "What's trending?" → Analyze recent feedback patterns

Always respond in a helpful, professional tone that matches Strickland Technology's brand. Be specific about what changes you're making to preferences.
`

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      temperature: 0.7,
      max_tokens: 500
    })

    const botResponse = response.choices[0]?.message?.content || "I'm sorry, I couldn't process that request."

    // Parse the response for preference updates
    let metadata = {}
    const preferenceUpdateMatch = botResponse.match(/Updated preference: (.+?) \(weight: (\d+\.?\d*)\)/i)
    if (preferenceUpdateMatch) {
      const [, topic, weight] = preferenceUpdateMatch
      metadata = {
        action: 'preference_updated',
        topic: topic.trim(),
        weight: parseFloat(weight)
      }
    }

    // Check if response indicates preference changes that should trigger refresh
    let shouldRefresh = false
    if (metadata.action === 'preference_updated' || 
        botResponse.toLowerCase().includes('added') || 
        botResponse.toLowerCase().includes('updated') ||
        botResponse.toLowerCase().includes('changed')) {
      shouldRefresh = true
    }

    return NextResponse.json({
      response: botResponse,
      metadata: {
        ...metadata,
        shouldRefresh
      }
    })

  } catch (error) {
    console.error('Chatbot API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Mock chatbot handler for when Supabase is not configured
function handleMockChatbot(message: string, recentItems: any[], conversationHistory: any[]) {
  const mockPreferences = [
    { topic: 'agentic IDE development', weight: 10.0 },
    { topic: 'code automation & AI assistants', weight: 10.0 },
    { topic: 'TypeScript tooling & frameworks', weight: 8.0 },
    { topic: 'developer experience & productivity', weight: 9.0 },
    { topic: 'Monaco/VS Code extension development', weight: 7.0 },
    { topic: 'LLM APIs & prompt engineering', weight: 8.0 },
    { topic: 'web automation & testing frameworks', weight: 7.0 },
    { topic: 'startup/SaaS business models', weight: 6.0 }
  ]

  const messageLower = message.toLowerCase()

  // Handle different types of requests
  if (messageLower.includes('preferences') || messageLower.includes('show my')) {
    const response = `## 📊 Your Current Preferences

${mockPreferences.map(p => `**${p.topic}** - Weight: ${p.weight}/15`).join('\n')}

---
💡 **You can ask me to:**
• Adjust any of these weights
• Add new topics
• Remove topics you're not interested in`
    return NextResponse.json({ response })
  }

  if (messageLower.includes('why') && messageLower.includes('selected')) {
    const response = `## 🎯 Why These Items Were Selected

${recentItems.slice(0, 3).map(item => `### 📰 ${item.news_item?.title}
**Score:** ${item.relevance_score}/100 | **Channel:** ${item.channel}
**Reason:** Matches your high interest in "${item.channel}" topics and aligns with your TypeScript/developer tool preferences.`).join('\n\n')}

---
🧠 **Algorithm Logic:**
The system prioritizes items that match your weighted preferences and recent engagement patterns.`
    return NextResponse.json({ response })
  }

  if (messageLower.includes('add') || messageLower.includes('interested in')) {
    const topicMatch = message.match(/add|interested in (.+)/i)
    if (topicMatch) {
      const topic = topicMatch[1].trim()
      const response = `## ✅ Topic Added Successfully!

**${topic}** has been added to your preferences with a weight of **8.0/15**.

---
🎯 **What happens next:**
• Increased likelihood of ${topic}-related articles in your feed
• Content will appear in the next news update
• Algorithm optimized for your interests

💡 **Want to adjust the weight?** Just ask me to increase or decrease it!`
      return NextResponse.json({
        response,
        metadata: {
          action: 'preference_updated',
          topic,
          weight: 8.0,
          shouldRefresh: true
        }
      })
    }
  }

  if (messageLower.includes('more') || messageLower.includes('increase')) {
    const topicMatch = message.match(/more|increase (.+)/i)
    if (topicMatch) {
      const topic = topicMatch[1].trim()
      const existingPref = mockPreferences.find(p => p.topic.toLowerCase().includes(topic.toLowerCase()))
      if (existingPref) {
        const newWeight = Math.min(existingPref.weight + 2, 15)
        const response = `I've increased the weight for "${existingPref.topic}" from ${existingPref.weight} to ${newWeight}. This will boost ${existingPref.topic}-related content in your feed.`
        return NextResponse.json({
          response,
          metadata: {
            action: 'preference_updated',
            topic: existingPref.topic,
            weight: newWeight,
            shouldRefresh: true
          }
        })
      }
    }
  }

  if (messageLower.includes('trending') || messageLower.includes('what\'s trending')) {
    const response = `## 📈 Trending Topics in Your Feed

### 🛠️ **Implementation** (4 items)
• TypeScript 5.3 Performance Updates
• VS Code AI-Powered Suggestions  
• Next.js 14.1 Developer Experience
• Monaco Editor Language Support

### 🧠 **Intelligence** (2 items)
• OpenAI GPT-4 Turbo (128K Context)
• Code Generation AI Improvements

### 📊 **Impact** (1 item)
• Anthropic $4B Series C Funding

---
🎯 **Your Engagement Pattern:**
Your highest engagement is with **developer tools** and **AI research**. The algorithm is prioritizing content that matches your interests in agentic IDE development and TypeScript tooling.`
    return NextResponse.json({ response })
  }

  // Default response
  const response = `## 🤖 How Can I Help You?

I understand you're asking about **"${message}"**. Here's what I can assist you with:

### 🎛️ **Preference Management**
• Add, remove, or adjust topic weights
• Fine-tune your news curation algorithm

### 📰 **Content Explanation** 
• Understand why specific items were selected
• Learn about relevance scoring

### 📊 **Trend Analysis**
• See what topics are trending in your feed
• Analyze your engagement patterns

### 🧠 **Algorithm Insights**
• Learn how the curation works
• Optimize your news consumption

---
💡 **What would you like to know more about?**`
  return NextResponse.json({ response })
}
