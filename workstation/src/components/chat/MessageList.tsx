import React, { useEffect, useRef } from 'react'
import { useStore } from '@/store/useStore'
import { UserMessage } from './UserMessage'
import { AgentMessage } from './AgentMessage'
import { Bot, Car, BookOpen, BarChart3, Mail, TrendingUp, Users, AlertTriangle, HeadphonesIcon, Settings2, Wrench, Loader2 } from 'lucide-react'
import type { Card, QuickAction } from '@/types'

interface MessageListProps {
  onCardAction?: (card: Card, action: string) => void
  onQuickPrompt?: (prompt: string) => void
  onQuickAction?: (action: string) => void
}

const sceneConfig: Record<string, { title: string; subtitle: string; prompts: { text: string; desc: string; icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>; color: string }[] }> = {
  marketing: {
    title: 'AI营销服工作台',
    subtitle: '一句话，让AI帮你完成营销内容生产',
    prompts: [
      { text: '推一下星耀X7的智能驾驶', desc: '针对高端用户群体的自动泊车卖点', icon: Car, color: 'text-primary' },
      { text: '帮我生成一组小红书种草笔记', desc: '符合当前流行的生活方式博主调性', icon: BookOpen, color: 'text-accent' },
      { text: '分析一下上周的内容数据', desc: '提供阅读量、转化率的对比趋势图', icon: BarChart3, color: 'text-success' },
      { text: '写一个试驾邀约短信', desc: '包含活动链接和个性化尊享话术', icon: Mail, color: 'text-warning' },
    ],
  },
  sales: {
    title: '销售智能助手',
    subtitle: 'AI帮你管理线索、生成话术、跟进客户',
    prompts: [
      { text: '帮我看看今天有哪些线索需要跟进', desc: '扫描CRM线索池，按优先级排序', icon: Users, color: 'text-primary' },
      { text: '张伟2天前留资还没联系，怎么跟进', desc: '生成针对性话术和跟进策略', icon: TrendingUp, color: 'text-success' },
      { text: '有没有线索要流失了', desc: 'AI监控意向温度，预警流失风险', icon: AlertTriangle, color: 'text-error' },
      { text: '帮我写一个试驾邀约话术', desc: '根据客户画像生成个性化话术', icon: Mail, color: 'text-warning' },
    ],
  },
  operations: {
    title: '运营监控中心',
    subtitle: 'AI实时监控运营数据，异常主动提醒',
    prompts: [
      { text: '今天各渠道数据怎么样', desc: '拉取抖音、小红书、微信全渠道数据', icon: BarChart3, color: 'text-primary' },
      { text: '有没有异常指标需要关注', desc: 'AI自动检测数据异常和趋势变化', icon: AlertTriangle, color: 'text-warning' },
      { text: '上周活动效果复盘', desc: '生成活动ROI、转化漏斗分析报告', icon: Settings2, color: 'text-success' },
      { text: '竞品动态监控', desc: '追踪竞品内容发布和营销动作', icon: TrendingUp, color: 'text-accent' },
    ],
  },
  service: {
    title: '服务智能调度',
    subtitle: 'AI帮你管理工单、调度资源、回访客户',
    prompts: [
      { text: '今天有哪些紧急工单', desc: '按优先级排列待处理工单', icon: Wrench, color: 'text-error' },
      { text: '帮我安排今天的客户回访', desc: '根据工单状态自动生成回访计划', icon: HeadphonesIcon, color: 'text-primary' },
      { text: 'X7智驾升级问题汇总', desc: '聚合同类问题，生成FAQ和话术', icon: Settings2, color: 'text-warning' },
      { text: '客户满意度趋势分析', desc: 'NPS变化趋势和关键影响因素', icon: BarChart3, color: 'text-success' },
    ],
  },
}

export function MessageList({ onCardAction, onQuickPrompt, onQuickAction }: MessageListProps) {
  const { messages, agentState, activeAgent } = useStore()
  const bottomRef = useRef<HTMLDivElement>(null)
  const isAgentActive = agentState.status === 'thinking' || agentState.status === 'executing'

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, isAgentActive])

  const config = sceneConfig[activeAgent] || sceneConfig.marketing

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full px-6">
          <div className="w-full max-w-lg flex flex-col items-center">
            <div className="mb-10 text-center">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-5 mx-auto ai-pulse shadow-lg shadow-primary/20">
                <Bot size={24} className="text-text-inverse" />
              </div>
              <h2 className="text-xl font-semibold mb-2 text-text-primary">{config.title}</h2>
              <p className="text-sm text-text-secondary">{config.subtitle}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full stagger-children">
              {config.prompts.map((prompt) => (
                <button
                  key={prompt.text}
                  onClick={() => onQuickPrompt?.(prompt.text)}
                  className="glass-card p-4 rounded-lg text-left flex items-start gap-3 group"
                >
                  <prompt.icon size={18} className={`${prompt.color} mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform duration-200`} strokeWidth={1.5} />
                  <div className="min-w-0">
                    <p className="font-medium text-text-primary mb-1 text-sm group-hover:text-primary transition-colors duration-200">{prompt.text}</p>
                    <p className="text-xs text-text-tertiary leading-relaxed">{prompt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {messages.length > 0 && (
        <div className="px-6 py-6 space-y-5 pb-20">
          {messages.map((message) =>
            message.role === 'user' ? <UserMessage key={message.id} message={message} /> :
            message.role === 'agent' ? <AgentMessage key={message.id} message={message} onCardAction={onCardAction} onQuickAction={onQuickAction} /> : null
          )}
          {isAgentActive && (
            <div className="flex items-start gap-3 animate-fade-in">
              <div className="w-7 h-7 rounded bg-primary flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                <Bot size={14} className="text-text-inverse" />
              </div>
              <div className="bg-agent-bubble px-4 py-3 rounded-lg rounded-tl-sm border border-agent-bubble-border shadow-sm">
                <div className="flex items-center gap-2">
                  <Loader2 size={14} className="text-primary animate-spin" />
                  <span className="text-sm text-text-tertiary">AI 正在思考中...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}
