'use client'

import { ClassifiedItem } from '@/lib/supabase'
import NewsCard from './NewsCard'

interface ChannelColumnProps {
  channel: 'implementation' | 'intelligence' | 'impact'
  items: (ClassifiedItem & { news_item?: any })[]
  onFeedback: (itemId: string, action: 'clicked' | 'saved' | 'skipped') => void
}

const channelConfig = {
  implementation: {
    title: 'Implementation',
    description: 'Tools, code, APIs, frameworks',
    icon: '🛠️',
    color: 'primary'
  },
  intelligence: {
    title: 'Intelligence', 
    description: 'AI research, new models, concepts',
    icon: '🧠',
    color: 'purple'
  },
  impact: {
    title: 'Impact',
    description: 'Business, market, adoption trends',
    icon: '📈',
    color: 'red'
  }
}

export default function ChannelColumn({ channel, items, onFeedback }: ChannelColumnProps) {
  const config = channelConfig[channel]
  
  return (
    <div className="flex-1 min-w-0">
      <div className={`channel-header channel-${channel}`}>
        <div className="flex items-center space-x-2">
          <span className="text-xl">{config.icon}</span>
          <div>
            <h2 className="font-semibold">{config.title}</h2>
            <p className="text-sm opacity-75">{config.description}</p>
          </div>
        </div>
        <div className="text-sm font-medium">
          {items.length} items
        </div>
      </div>
      
      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No items in this channel yet.</p>
            <p className="text-sm">Check back after the next news update!</p>
          </div>
        ) : (
          items.map((item) => (
            <NewsCard
              key={item.id}
              item={item}
              onFeedback={onFeedback}
            />
          ))
        )}
      </div>
    </div>
  )
}
