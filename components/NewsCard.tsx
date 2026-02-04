'use client'

import { useState } from 'react'
import { ExternalLink, Bookmark, BookmarkCheck, X } from 'lucide-react'
import { ClassifiedItem } from '@/lib/supabase'
import { PROJECT_MAP } from '@/lib/project-registry'

const PROJECT_COLOR_CLASSES: Record<string, string> = {
  purple: 'bg-purple-100 text-purple-800',
  blue: 'bg-blue-100 text-blue-800',
  orange: 'bg-orange-100 text-orange-800',
  green: 'bg-green-100 text-green-800',
  slate: 'bg-slate-100 text-slate-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  pink: 'bg-pink-100 text-pink-800',
  cyan: 'bg-cyan-100 text-cyan-800',
}

const ACTION_TYPE_LABELS: Record<string, string> = {
  integrate: 'Integrate',
  upgrade: 'Upgrade',
  optimize: 'Optimize',
  learn: 'Learn',
  configure: 'Configure',
  migrate: 'Migrate',
}

interface NewsCardProps {
  item: ClassifiedItem & { news_item?: any }
  onFeedback: (itemId: string, action: 'clicked' | 'saved' | 'skipped') => void
}

export default function NewsCard({ item, onFeedback }: NewsCardProps) {
  const [isSaved, setIsSaved] = useState(false)
  const [isSkipped, setIsSkipped] = useState(false)

  const handleClick = () => {
    window.open(item.news_item?.url, '_blank')
    onFeedback(item.id, 'clicked')
  }

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsSaved(!isSaved)
    onFeedback(item.id, isSaved ? 'skipped' : 'saved')
  }

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsSkipped(!isSkipped)
    onFeedback(item.id, isSkipped ? 'clicked' : 'skipped')
  }

  const getRelevanceClass = (score: number) => {
    if (score >= 80) return 'relevance-high'
    if (score >= 60) return 'relevance-medium'
    return 'relevance-low'
  }

  const getRelevanceLabel = (score: number) => {
    if (score >= 80) return 'High'
    if (score >= 60) return 'Medium'
    return 'Low'
  }

  if (isSkipped) {
    return null
  }

  return (
    <div 
      className={`news-card cursor-pointer group ${isSaved ? 'ring-2 ring-blue-500' : ''}`}
      onClick={handleClick}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
          {item.news_item?.title || 'Untitled'}
        </h3>
        <div className="flex items-center space-x-1 ml-2">
          <span className={`relevance-badge ${getRelevanceClass(item.relevance_score)}`}>
            {getRelevanceLabel(item.relevance_score)}
          </span>
          <button
            onClick={handleSave}
            className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
            title={isSaved ? 'Remove from saved' : 'Save for later'}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>
          <button
            onClick={handleSkip}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            title="Skip this item"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 mb-3 line-clamp-3">
        {item.summary}
      </p>

      {item.is_actionable && item.applicable_project && (() => {
        const project = PROJECT_MAP[item.applicable_project]
        if (!project) return null
        const colorClass = PROJECT_COLOR_CLASSES[project.color] || 'bg-gray-100 text-gray-800'
        return (
          <div className="mb-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${colorClass}`}>
                {project.name}
              </span>
              {item.action_type && (
                <span className="text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  {ACTION_TYPE_LABELS[item.action_type] || item.action_type}
                </span>
              )}
            </div>
            {item.action_summary && (
              <p className="text-xs text-emerald-900 leading-snug">{item.action_summary}</p>
            )}
          </div>
        )
      })()}

      <div className="flex justify-between items-center text-xs text-gray-500">
        <span className="bg-gray-100 px-2 py-1 rounded">
          {item.news_item?.source || 'Unknown'}
        </span>
        <div className="flex items-center space-x-2">
          <span>Score: {item.relevance_score}</span>
          <ExternalLink className="w-3 h-3" />
        </div>
      </div>
    </div>
  )
}
