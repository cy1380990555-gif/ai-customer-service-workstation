import React from 'react'
import { useStore } from '@/store/useStore'
import { Bot, Bell, Clock, Zap } from 'lucide-react'

export function AgentStatus() {
  const { agentState, contentStep } = useStore()
  const isActive = agentState.status === 'thinking' || agentState.status === 'executing'

  const stepTitles: Record<string, string> = {
    direction: '新营销内容',
    outline: '大纲确认',
    generating: '内容生成中',
    preview: '内容预览',
    distribute: '分发配置',
  }

  return (
    <header className={`h-12 flex items-center justify-between px-6 border-b border-border bg-bg-surface z-40 ${isActive ? 'border-b-2 border-b-primary' : ''}`}>
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-medium text-text-primary">
          {stepTitles[contentStep] || 'AI营销服工作台'}
        </h2>
        {isActive && (
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-primary-light rounded text-xs font-medium text-primary border border-primary-border">
            <Bot size={12} className="text-primary animate-pulse" />
            {agentState.currentAgent}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button className="text-text-tertiary hover:text-text-secondary transition-colors p-1.5 rounded hover:bg-bg-hover">
          <Bell size={16} strokeWidth={1.5} />
        </button>
        <button className="text-text-tertiary hover:text-text-secondary transition-colors p-1.5 rounded hover:bg-bg-hover">
          <Clock size={16} strokeWidth={1.5} />
        </button>
        <button className="bg-primary px-3 py-1 rounded text-text-inverse font-medium text-sm hover:bg-primary-hover transition-all flex items-center gap-1.5 h-8">
          <Zap size={12} />
          Deploy
        </button>
      </div>
    </header>
  )
}
