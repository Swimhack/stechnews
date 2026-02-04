'use client'

import { useState, useEffect } from 'react'
import { ClassifiedItem } from '@/lib/supabase'
import ChannelColumn from '@/components/ChannelColumn'
import ChatBot from '@/components/ChatBot'
import { RefreshCw, Settings, TrendingUp, MessageCircle, Zap } from 'lucide-react'

export default function Dashboard() {
  const [items, setItems] = useState<(ClassifiedItem & { news_item?: any })[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [isChatbotOpen, setIsChatbotOpen] = useState(false)
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true)
  const [showOnlyActionable, setShowOnlyActionable] = useState(false)

  const fetchDigest = async () => {
    try {
      const response = await fetch('/api/digest')
      if (!response.ok) {
        throw new Error('Failed to fetch digest')
      }
      const data = await response.json()
      setItems(data.items || [])
      setLastUpdated(new Date())
    } catch (error) {
      console.error('Error fetching digest:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDigest()
  }, [])

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefreshEnabled) return

    const interval = setInterval(() => {
      console.log('Auto-refreshing news...')
      fetchDigest()
    }, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)
  }, [autoRefreshEnabled])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchDigest()
  }

  const handleFeedback = async (itemId: string, action: 'clicked' | 'saved' | 'skipped') => {
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          item_id: itemId,
          action: action
        })
      })
    } catch (error) {
      console.error('Error recording feedback:', error)
    }
  }

  const handlePreferenceUpdate = async (topic: string, weight: number) => {
    try {
      await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, weight })
      })
      
      // Show a success message or refresh the page
      console.log(`Updated preference: ${topic} -> ${weight}`)
    } catch (error) {
      console.error('Error updating preference:', error)
    }
  }

  const handleRefreshTrigger = async () => {
    console.log('Chatbot triggered refresh - fetching new news...')
    await fetchDigest()
  }

  const actionableItems = items.filter(item => item.is_actionable)
  const filteredItems = showOnlyActionable ? actionableItems : items

  const implementationItems = filteredItems.filter(item => item.channel === 'implementation')
  const intelligenceItems = filteredItems.filter(item => item.channel === 'intelligence')
  const impactItems = filteredItems.filter(item => item.channel === 'impact')

  const totalItems = items.length
  const highRelevanceItems = items.filter(item => item.relevance_score >= 80).length

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600">Loading your personalized news digest...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="stats-card">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Today's AI Digest</h2>
            <p className="text-sm text-gray-600">
              {lastUpdated ? `Last updated: ${lastUpdated.toLocaleTimeString()}` : 'Never updated'}
              {autoRefreshEnabled && (
                <span className="ml-2 text-green-600 text-xs">
                  <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse mr-1"></span>
                  Auto-refresh active
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsChatbotOpen(true)}
              className="strickland-button"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              AI Assistant
            </button>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="strickland-button-secondary"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
              className={`strickland-button-secondary ${autoRefreshEnabled ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-700'}`}
            >
              <div className={`w-2 h-2 mr-2 rounded-full ${autoRefreshEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              Auto-Refresh
            </button>
            <button
              onClick={() => setShowOnlyActionable(!showOnlyActionable)}
              className={`strickland-button-secondary ${showOnlyActionable ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-700'}`}
            >
              <Zap className={`w-4 h-4 mr-2 ${showOnlyActionable ? 'text-emerald-500' : ''}`} />
              Actionable Only
            </button>
            <button className="strickland-button-secondary">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="stats-number">{totalItems}</div>
            <div className="stats-label">Total Items</div>
          </div>
          <div className="text-center">
            <div className="stats-number text-green-600">{highRelevanceItems}</div>
            <div className="stats-label">High Relevance</div>
          </div>
          <div className="text-center">
            <div className="stats-number text-emerald-600">{actionableItems.length}</div>
            <div className="stats-label">Actionable</div>
          </div>
          <div className="text-center">
            <div className="stats-number">
              {Math.round((highRelevanceItems / Math.max(totalItems, 1)) * 100)}%
            </div>
            <div className="stats-label">Relevance Rate</div>
          </div>
        </div>
      </div>

      {/* Channel Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChannelColumn
          channel="implementation"
          items={implementationItems}
          onFeedback={handleFeedback}
        />
        <ChannelColumn
          channel="intelligence"
          items={intelligenceItems}
          onFeedback={handleFeedback}
        />
        <ChannelColumn
          channel="impact"
          items={impactItems}
          onFeedback={handleFeedback}
        />
      </div>

      {/* Empty State */}
      {totalItems === 0 && (
        <div className="text-center py-12">
          <TrendingUp className="w-12 h-12 text-primary-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No news items yet</h3>
          <p className="text-gray-600 mb-6">
            The AI system is fetching and processing news from TLDR sources.
          </p>
          <button
            onClick={handleRefresh}
            className="strickland-button"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Check for Updates
          </button>
        </div>
      )}

      {/* ChatBot Component */}
      <ChatBot
        isOpen={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
        onPreferenceUpdate={handlePreferenceUpdate}
        onRefreshTrigger={handleRefreshTrigger}
        recentItems={items}
      />
    </div>
  )
}
