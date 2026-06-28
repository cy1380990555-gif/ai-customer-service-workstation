import React, { useState } from 'react'
import type { Message, Card, ToolCall, QuickAction } from '@/types'
import { Bot, Check, Loader2, X, Play, Send, AlertTriangle, Edit3, RefreshCw, CheckCircle2, Video, BookOpen, Zap, ArrowRight, Phone, MessageSquare, Clock, User, Tag, Thermometer, FileText, Calendar, PhoneCall, Image,type LucideIcon } from 'lucide-react'

interface AgentMessageProps {
  message: Message
  onCardAction?: (card: Card, action: string) => void
  onQuickAction?: (action: string) => void
}

function ExecutionFlow({ tools }: { tools: ToolCall[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-text-tertiary">
      {tools.map((tool, i) => (
        <span key={i} className="flex items-center gap-1">
          {tool.status === 'done' && <CheckCircle2 size={12} className="text-success" />}
          {tool.status === 'running' && <Loader2 size={12} className="text-primary animate-spin" />}
          {tool.status === 'error' && <X size={12} className="text-error" />}
          <span>{tool.name}</span>
        </span>
      ))}
    </div>
  )
}

function DirectionCard({ card, onAction }: { card: Card; onAction?: (card: Card, action: string) => void }) {
  const data = card.data as {
    id: string; label: string; title: string; description: string
    channels: string; effect: string; sellingPoints: string[]; recommended?: boolean
  }
  const [selected, setSelected] = useState(false)
  const [hovered, setHovered] = useState(false)

  const handleClick = () => {
    if (selected) return
    setSelected(true)
    setTimeout(() => onAction?.(card, 'select'), 300)
  }

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
      className={`relative p-4 rounded-lg border transition-all duration-200 cursor-pointer group overflow-hidden ${
        selected
          ? 'border-primary bg-primary-light shadow-md scale-[1.01]'
          : hovered
            ? 'border-primary-border bg-bg-surface shadow-md hover:scale-[1.005]'
            : data.recommended
              ? 'border-primary-border bg-bg-surface hover:shadow-md'
              : 'border-border bg-bg-surface hover:border-primary-border hover:shadow-md'
      }`}
    >
      {/* 推荐标识 - 左侧指示条 */}
      {data.recommended && !selected && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-primary-hover rounded-l" />
      )}

      {/* 选中状态 - 右侧对勾 */}
      {selected && (
        <div className="absolute top-3 right-3 animate-scale-in">
          <CheckCircle2 size={18} className="text-primary" strokeWidth={2.5} />
        </div>
      )}

      {/* Hover 装饰 - 右上角渐变 */}
      {!selected && hovered && (
        <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-bl-full pointer-events-none" />
      )}

      <div className="flex items-center gap-2 mb-2">
        <span className={`text-xs font-medium px-2 py-0.5 rounded transition-colors ${
          data.recommended ? 'bg-primary text-text-inverse' : 'bg-bg-active text-text-tertiary'
        }`}>{data.label}</span>
        <span className="font-medium text-text-primary text-sm">{data.title}</span>
        {data.recommended && (
          <span className="text-xs bg-warning-light text-warning px-2 py-0.5 rounded font-medium">推荐</span>
        )}
      </div>
      <p className="text-sm text-text-secondary mb-2.5 leading-relaxed">{data.description}</p>
      <div className="flex flex-wrap gap-1.5">
        {data.sellingPoints.map((sp) => (
          <span key={sp} className="text-xs bg-primary-light text-primary px-2 py-0.5 rounded border border-primary-border/50">{sp}</span>
        ))}
      </div>
    </div>
  )
}

function OutlineCard({ card, onAction }: { card: Card; onAction?: (card: Card, action: string) => void }) {
  const data = card.data as {
    video: { items: { index: string; title: string; duration: string; content: string; visual: string }[]; bgm: string; tags: string[] }
    image: { pages: { index: string; title: string; content: string; visual: string }[]; style: string; tags: string[] }
  }

  return (
    <div className="overflow-hidden rounded border border-border bg-bg-surface animate-scale-in">
      <div className="bg-bg-surface-alt px-4 py-2 border-b border-border flex items-center gap-2">
        <Video size={14} className="text-text-tertiary" />
        <span className="text-xs font-medium text-text-secondary">抖音短视频大纲</span>
      </div>
      <table className="w-full text-sm text-left border-collapse">
        <thead>
          <tr className="bg-bg-surface-alt text-text-tertiary font-medium border-b border-border text-xs">
            <th className="px-4 py-2 font-medium"># 段落</th>
            <th className="px-4 py-2 font-medium">时长</th>
            <th className="px-4 py-2 font-medium">内容</th>
            <th className="px-4 py-2 font-medium">画面</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-light text-text-primary">
          {data.video.items.map((item, i) => (
            <tr key={item.index} className={i % 2 === 1 ? 'bg-bg-surface-alt/50' : ''}>
              <td className="px-4 py-2">{item.index} {item.title}</td>
              <td className="px-4 py-2 text-primary font-medium font-mono">{item.duration}</td>
              <td className="px-4 py-2">{item.content}</td>
              <td className="px-4 py-2 text-text-secondary">{item.visual}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-t border-border">
        <div className="bg-bg-surface-alt px-4 py-2 border-b border-border flex items-center gap-2">
          <BookOpen size={14} className="text-text-tertiary" />
          <span className="text-xs font-medium text-text-secondary">小红书图文大纲</span>
        </div>
        <div className="p-3 space-y-1.5">
          {data.image.pages.map((page) => (
            <div key={page.index} className="flex items-center gap-2">
              <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                page.index === '封面' ? 'text-primary bg-primary-light' : 'text-text-tertiary bg-bg-surface-alt'
              }`}>{page.index}</span>
              <p className="text-sm text-text-primary truncate">{page.title}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-2 p-3 border-t border-border">
        <button onClick={() => onAction?.(card, 'confirm_outline')} className="flex-1 bg-primary text-text-inverse text-sm py-1.5 rounded font-medium hover:bg-primary-hover transition-all h-8">确认大纲</button>
        <button onClick={() => onAction?.(card, 'adjust_outline')} className="flex-1 bg-bg-surface text-primary text-sm py-1.5 rounded border border-primary-border hover:bg-primary-light transition-all font-medium h-8">调整大纲</button>
      </div>
    </div>
  )
}

function ProgressCard({ card }: { card: Card }) {
  const data = card.data as { items: { label: string; progress: number }[] }
  return (
    <div className="rounded border border-border bg-bg-surface p-4 animate-scale-in">
      <div className="space-y-3">
        {data.items.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-text-primary font-medium">{item.label}</span>
              <span className="text-text-tertiary font-mono text-xs">{item.progress}%</span>
            </div>
            <div className="h-1.5 bg-bg-active rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${item.progress}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DistributionCard({ card, onAction }: { card: Card; onAction?: (card: Card, action: string) => void }) {
  const data = card.data as { channels: { name: string; account: string; scheduledTime: string; status: string }[] }
  return (
    <div className="rounded border border-border bg-bg-surface p-4 animate-scale-in">
      <div className="flex items-center gap-2 mb-3">
        <Send size={14} className="text-primary" />
        <span className="text-sm font-medium text-text-primary">分发配置</span>
      </div>
      <div className="space-y-2">
        {data.channels.map((ch, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded bg-bg-surface-alt border border-border-light">
            <div>
              <div className="text-sm font-medium text-text-primary">{ch.name}</div>
              <div className="text-xs text-text-tertiary">{ch.account}</div>
            </div>
            <span className="text-sm font-medium text-primary">{ch.scheduledTime}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-3">
        <button onClick={() => onAction?.(card, 'schedule')} className="flex-1 bg-primary text-text-inverse text-sm py-1.5 rounded font-medium hover:bg-primary-hover transition-all h-8">定时发布</button>
        <button onClick={() => onAction?.(card, 'publish_now')} className="flex-1 bg-bg-surface text-primary text-sm py-1.5 rounded border border-primary-border hover:bg-primary-light transition-all font-medium h-8">立即发布</button>
      </div>
    </div>
  )
}

function AlertCard({ card }: { card: Card }) {
  const data = card.data as { level: string; title: string; message: string }
  const levelConfig: Record<string, { bg: string; border: string; color: string }> = {
    urgent: { bg: 'bg-error-light', border: 'border-error/20', color: 'text-error' },
    warning: { bg: 'bg-warning-light', border: 'border-warning/20', color: 'text-warning' },
    info: { bg: 'bg-primary-light', border: 'border-primary-border', color: 'text-primary' },
  }
  const config = levelConfig[data.level] || levelConfig.info
  return (
    <div className={`${config.bg} border ${config.border} rounded p-4 animate-scale-in`}>
      <div className="flex items-center gap-2 mb-1">
        <AlertTriangle size={14} className={config.color} />
        <span className={`text-sm font-medium ${config.color}`}>{data.title}</span>
      </div>
      <p className="text-sm text-text-primary leading-relaxed ml-5">{data.message}</p>
    </div>
  )
}

function ContentPreviewCard({ card, onAction }: { card: Card; onAction?: (card: Card, action: string) => void }) {
  const data = card.data as { type: string; title: string; content: string }
  const [confirmed, setConfirmed] = useState(false)
  return (
    <div className="rounded border border-border bg-bg-surface p-4 animate-scale-in">
      <div className="text-sm font-medium mb-2 text-text-primary">{data.title}</div>
      <div className="bg-bg-surface-alt rounded p-3 text-sm text-text-primary whitespace-pre-line leading-relaxed max-h-40 overflow-y-auto border border-border-light">
        {data.content}
      </div>
      <div className="flex items-center gap-4 mt-3">
        <button className="flex items-center gap-1 text-sm text-primary hover:text-primary-hover font-medium"><Edit3 size={12} /> 编辑</button>
        <button className="flex items-center gap-1 text-sm text-text-tertiary hover:text-text-secondary"><RefreshCw size={12} /> 重新生成</button>
        <button onClick={() => setConfirmed(true)} className={`ml-auto flex items-center gap-1 text-sm font-medium px-3 py-1 rounded transition-all h-7 ${
          confirmed ? 'bg-success-light text-success' : 'bg-primary text-text-inverse hover:bg-primary-hover'
        }`}>
          <CheckCircle2 size={12} /> {confirmed ? '已确认' : '确认'}
        </button>
      </div>
      {!confirmed && (
        <button onClick={() => onAction?.(card, 'confirm_preview')} className="w-full mt-2 bg-primary text-text-inverse text-sm py-1.5 rounded font-medium hover:bg-primary-hover transition-all h-8">
          确认并分发
        </button>
      )}
    </div>
  )
}

function LeadListCard({ card }: { card: Card }) {
  const data = card.data as { leads: { id: string; name: string; source: string; intent: number; temperature: number; lastContact: string; status: string; vehicle: string; tags: string[] }[] }
  return (
    <div className="rounded border border-border bg-bg-surface animate-scale-in overflow-hidden">
      <div className="bg-bg-surface-alt px-4 py-2 border-b border-border flex items-center gap-2">
        <User size={14} className="text-primary" />
        <span className="text-xs font-medium text-text-secondary">线索优先级排序</span>
      </div>
      <div className="divide-y divide-border-light">
        {data.leads.map((lead, i) => (
          <div key={lead.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-bg-hover transition-colors cursor-pointer">
            <span className="text-xs font-medium text-text-tertiary w-4">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-text-primary">{lead.name}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded ${
                  lead.status === '流失预警' ? 'bg-error-light text-error' :
                  lead.status === 'AI外呼确认' ? 'bg-primary-light text-primary' :
                  lead.status === '待跟进' ? 'bg-warning-light text-warning' :
                  'bg-bg-surface-alt text-text-tertiary'
                }`}>{lead.status}</span>
              </div>
              <div className="flex items-center gap-3 mt-0.5 text-xs text-text-tertiary">
                <span>{lead.source}</span>
                <span>{lead.vehicle}</span>
                <span>上次联系：{lead.lastContact}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <div className="flex items-center gap-1">
                <Thermometer size={10} className={lead.temperature < 30 ? 'text-error' : lead.temperature < 60 ? 'text-warning' : 'text-success'} />
                <span className={`text-xs font-medium ${lead.temperature < 30 ? 'text-error' : lead.temperature < 60 ? 'text-warning' : 'text-success'}`}>{lead.temperature}°C</span>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, j) => (
                  <div key={j} className={`w-1.5 h-1.5 rounded-full ${j < lead.intent ? 'bg-primary' : 'bg-bg-active'}`} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AICallResultCard({ card }: { card: Card }) {
  const data = card.data as { leadId: string; leadName: string; callTime: string; duration: string; intent: number; keyPoints: string[]; originalQuote: string; recommendation: string; script: string }
  return (
    <div className="rounded border border-border bg-bg-surface p-4 animate-scale-in">
      <div className="flex items-center gap-2 mb-3">
        <PhoneCall size={14} className="text-primary" />
        <span className="text-sm font-medium text-text-primary">AI外呼结果 · {data.leadName}</span>
        <span className="text-xs text-text-tertiary ml-auto">{data.callTime} · {data.duration}</span>
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-tertiary">意向等级</span>
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, j) => (
              <div key={j} className={`w-2 h-2 rounded-full ${j < data.intent ? 'bg-primary' : 'bg-bg-active'}`} />
            ))}
          </div>
        </div>
        <div>
          <span className="text-xs text-text-tertiary">关键信息</span>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {data.keyPoints.map((kp) => (
              <span key={kp} className="text-xs bg-primary-light text-primary px-2 py-0.5 rounded">{kp}</span>
            ))}
          </div>
        </div>
        <div className="bg-bg-surface-alt rounded p-2.5 border-l-2 border-primary text-sm text-text-primary italic">
          {data.originalQuote}
        </div>
        <div className="bg-primary-light rounded p-3 border border-primary-border">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Phone size={12} className="text-primary" />
            <span className="text-xs font-medium text-primary">推荐话术</span>
          </div>
          <p className="text-sm text-text-primary leading-relaxed">{data.script}</p>
        </div>
      </div>
    </div>
  )
}

function LeadAlertCard({ card }: { card: Card }) {
  const data = card.data as { leadId: string; leadName: string; type: string; temperatureHistory: { date: string; temp: number; event: string }[]; aiCallSummary: string; recommendation: string }
  return (
    <div className="rounded border border-error/20 bg-error-light p-4 animate-scale-in">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={14} className="text-error" />
        <span className="text-sm font-medium text-error">流失预警 · {data.leadName}</span>
      </div>
      <div className="space-y-2">
        <div>
          <span className="text-xs text-text-tertiary">意向温度变化</span>
          <div className="flex items-end gap-1 mt-1 h-10">
            {data.temperatureHistory.map((h) => (
              <div key={h.date} className="flex flex-col items-center flex-1">
                <div className={`w-full rounded-sm ${h.temp < 30 ? 'bg-error' : h.temp < 60 ? 'bg-warning' : 'bg-success'}`} style={{ height: `${h.temp}%` }} />
                <span className="text-[10px] text-text-tertiary mt-0.5">{h.date}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-bg-surface rounded p-2.5 border border-border-light">
          <span className="text-xs text-text-tertiary">AI外呼摘要</span>
          <p className="text-sm text-text-primary mt-0.5">{data.aiCallSummary}</p>
        </div>
        <p className="text-sm text-error font-medium">{data.recommendation}</p>
      </div>
    </div>
  )
}

function FollowUpScriptCard({ card }: { card: Card }) {
  const data = card.data as { leadId: string; leadName: string; scripts: { channel: string; script: string; tips: string }[] }
  return (
    <div className="rounded border border-border bg-bg-surface p-4 animate-scale-in">
      <div className="flex items-center gap-2 mb-3">
        <MessageSquare size={14} className="text-primary" />
        <span className="text-sm font-medium text-text-primary">跟进话术 · {data.leadName}</span>
      </div>
      <div className="space-y-2">
        {data.scripts.map((s, i) => (
          <div key={i} className="bg-bg-surface-alt rounded p-3 border border-border-light">
            <div className="flex items-center gap-1.5 mb-1.5">
              {s.channel === '电话' ? <Phone size={12} className="text-primary" /> : <MessageSquare size={12} className="text-accent" />}
              <span className="text-xs font-medium text-text-secondary">{s.channel}</span>
            </div>
            <p className="text-sm text-text-primary leading-relaxed">{s.script}</p>
            <p className="text-xs text-primary mt-1.5">💡 {s.tips}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function FollowUpTaskCard({ card }: { card: Card }) {
  const data = card.data as { leadId: string; leadName: string; channel: string; script: string; nextReminder: string; status: string }
  return (
    <div className="rounded border border-primary-border bg-primary-light p-4 animate-scale-in">
      <div className="flex items-center gap-2 mb-3">
        <Calendar size={14} className="text-primary" />
        <span className="text-sm font-medium text-primary">跟进任务已创建</span>
      </div>
      <div className="space-y-1.5 text-sm">
        <div className="flex items-center gap-2">
          <User size={12} className="text-text-tertiary" />
          <span className="text-text-primary">{data.leadName}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone size={12} className="text-text-tertiary" />
          <span className="text-text-primary">{data.channel} · {data.script}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={12} className="text-text-tertiary" />
          <span className="text-primary font-medium">{data.nextReminder}</span>
        </div>
      </div>
    </div>
  )
}

function renderCard(card: Card, onCardAction?: (card: Card, action: string) => void) {
  switch (card.type) {
    case 'direction': return <DirectionCard key={card.type + JSON.stringify(card.data)} card={card} onAction={onCardAction} />
    case 'outline': return <OutlineCard key={card.type + JSON.stringify(card.data)} card={card} onAction={onCardAction} />
    case 'progress': return <ProgressCard key={card.type + JSON.stringify(card.data)} card={card} />
    case 'distribution': return <DistributionCard key={card.type + JSON.stringify(card.data)} card={card} onAction={onCardAction} />
    case 'alert': return <AlertCard key={card.type + JSON.stringify(card.data)} card={card} />
    case 'video_preview': case 'image_preview': return <ContentPreviewCard key={card.type + JSON.stringify(card.data)} card={card} onAction={onCardAction} />
    case 'lead_list': return <LeadListCard key={card.type + JSON.stringify(card.data)} card={card} />
    case 'ai_call_result': return <AICallResultCard key={card.type + JSON.stringify(card.data)} card={card} />
    case 'lead_alert': return <LeadAlertCard key={card.type + JSON.stringify(card.data)} card={card} />
    case 'followup_script': return <FollowUpScriptCard key={card.type + JSON.stringify(card.data)} card={card} />
    case 'followup_task': return <FollowUpTaskCard key={card.type + JSON.stringify(card.data)} card={card} />
    case 'content_category': return <ContentCategoryCard key={card.type + JSON.stringify(card.data)} card={card} onAction={onCardAction} />
    default: return null
  }
}

function ContentCategoryCard({ card, onAction }: { card: Card; onAction?: (card: Card, action: string) => void }) {
  const data = card.data as {
    category: string
    label: string
    description: string
    icon: string
    examples: string[]
    recommended?: boolean
  }
  const [selected, setSelected] = useState(false)
  const [hovered, setHovered] = useState(false)

  const handleClick = () => {
    if (selected) return
    setSelected(true)
    setTimeout(() => onAction?.(card, 'select'), 300)
  }

  const getIcon = () => {
    switch (data.icon) {
      case 'book':
        return <BookOpen size={28} className="text-text-primary" />
      case 'image':
        return <Image size={28} className="text-text-primary" />
      case 'video':
        return <Video size={28} className="text-text-primary" />
      default:
        return <Zap size={28} className="text-text-primary" />
    }
  }

  const getCategoryColor = () => {
    switch (data.category) {
      case 'text':
        return 'from-primary/10 to-primary/5'
      case 'image':
        return 'from-accent/10 to-accent/5'
      case 'video':
        return 'from-success/10 to-success/5'
      default:
        return 'from-primary/10 to-primary/5'
    }
  }

  const getCategoryBadgeColor = () => {
    switch (data.category) {
      case 'text':
        return 'bg-primary-light text-primary'
      case 'image':
        return 'bg-accent-light text-accent'
      case 'video':
        return 'bg-success-light text-success'
      default:
        return 'bg-primary-light text-primary'
    }
  }

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
      className={`relative p-5 rounded-xl border transition-all duration-300 cursor-pointer group overflow-hidden ${
        selected
          ? 'border-primary bg-primary-light shadow-lg scale-[1.02]'
          : hovered
            ? 'border-primary-border bg-bg-surface shadow-lg hover:scale-[1.01]'
            : 'border-border bg-bg-surface hover:border-primary-border hover:shadow-md'
      }`}
    >
      {/* 选中状态 - 右侧对勾 */}
      {selected && (
        <div className="absolute top-4 right-4 animate-scale-in">
          <CheckCircle2 size={20} className="text-primary" strokeWidth={2.5} />
        </div>
      )}

      {/* Hover 装饰 - 右上角渐变 */}
      {!selected && hovered && (
        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full pointer-events-none" />
      )}

      {/* 渐变背景 */}
      <div className={`absolute inset-0 bg-gradient-to-br ${getCategoryColor()} pointer-events-none`} />

      <div className="relative">
        {/* 图标 */}
        <div className={`w-14 h-14 rounded-xl bg-bg-surface flex items-center justify-center mb-4 shadow-sm border border-border-light ${
          data.recommended ? 'ring-2 ring-primary ring-offset-2' : ''
        }`}>
          {getIcon()}
        </div>

        {/* 标题和标签 */}
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-xs font-medium px-2.5 py-1 rounded ${getCategoryBadgeColor()}`}>{data.label}</span>
          {data.recommended && (
            <span className="text-xs bg-warning-light text-warning px-2 py-0.5 rounded font-medium">推荐</span>
          )}
        </div>

        {/* 描述 */}
        <p className="text-sm text-text-secondary mb-3 leading-relaxed">{data.description}</p>

        {/* 示例 */}
        {data.examples && data.examples.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {data.examples.map((example, i) => (
              <span key={i} className="text-xs bg-bg-surface text-text-tertiary px-2 py-0.5 rounded border border-border-light">{example}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function QuickActions({ actions, onAction }: { actions: QuickAction[]; onAction?: (action: string) => void }) {
  return (
    <div className="flex gap-2 mt-1">
      {actions.map((qa) => (
        <button
          key={qa.action}
          onClick={() => onAction?.(qa.action)}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded text-sm font-medium bg-primary text-text-inverse hover:bg-primary-hover transition-all h-8"
        >
          {qa.label}
          <ArrowRight size={12} />
        </button>
      ))}
    </div>
  )
}

export function AgentMessage({ message, onCardAction, onQuickAction }: AgentMessageProps) {
  return (
    <div className="flex items-start gap-3 animate-slide-up">
      <div className="w-7 h-7 rounded bg-primary flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
        <Bot size={14} className="text-text-inverse" />
      </div>
      <div className="bg-agent-bubble px-4 py-3 rounded-lg rounded-tl-sm max-w-2xl border border-agent-bubble-border shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex flex-col gap-3">
          {message.executionFlow && message.executionFlow.length > 0 && <ExecutionFlow tools={message.executionFlow} />}
          <p className="text-text-primary text-sm leading-relaxed">{message.content}</p>
          {message.cards && message.cards.map((card) => renderCard(card, onCardAction))}
          {message.quickActions && <QuickActions actions={message.quickActions} onAction={onQuickAction} />}
        </div>
      </div>
    </div>
  )
}
