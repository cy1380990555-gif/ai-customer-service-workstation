import React from 'react'
import { useStore } from '@/store/useStore'
import { Sparkles, Car, Flame, Image, CheckCircle2, Play, Send, Video, BookOpen, ArrowRight, Sliders, Rocket, Zap, FolderOpen, Clock, Tag } from 'lucide-react'

interface ContextPanelProps {
  onQuickPrompt?: (prompt: string) => void
  onConfirmOutline?: () => void
  onConfirmPreview?: () => void
}

export function ContextPanel({ onQuickPrompt, onConfirmOutline, onConfirmPreview }: ContextPanelProps) {
  const { contentStep, outline, contents, distribution } = useStore()

  const panelWidth = contentStep === 'outline' ? 'w-64' : 'w-56'

  const steps = [
    { label: '方向选择', done: contentStep !== 'direction', active: false },
    { label: '大纲确认', done: ['generating', 'preview', 'distribute'].includes(contentStep), active: contentStep === 'outline' },
    { label: '内容生成', done: ['preview', 'distribute'].includes(contentStep), active: contentStep === 'generating' },
    { label: '确认分发', done: contentStep === 'distribute', active: contentStep === 'distribute' },
  ]

  const renderDefaultPanel = () => (
    <div className="p-4 space-y-5">
      <section>
        <h3 className="flex items-center gap-2 font-medium text-text-primary mb-3 text-sm">
          <FolderOpen size={14} className="text-primary" />
          品牌素材库
        </h3>
        <div className="space-y-2">
          {[
            { icon: Car, label: '车型', value: '星耀X7' },
            { icon: Tag, label: '卖点', value: '智能驾驶' },
            { icon: Image, label: '素材', value: '图片12 / 视频4' },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between p-2.5 rounded bg-bg-surface border border-border-light">
              <div className="flex items-center gap-2">
                <item.icon size={14} className="text-text-tertiary" />
                <span className="text-text-secondary text-sm">{item.label}</span>
              </div>
              <span className="font-medium text-primary text-sm">{item.value}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="flex items-center gap-2 font-medium text-text-primary mb-3 text-sm">
          <CheckCircle2 size={14} className="text-primary" />
          生产进度
        </h3>
        <div className="flex items-center gap-1">
          {steps.map((step, i) => (
            <React.Fragment key={i}>
              <div className={`w-2 h-2 rounded-full ${
                step.done ? 'bg-success' :
                step.active ? 'bg-primary animate-pulse' :
                'bg-bg-active border border-border'
              }`} title={step.label} />
              {i < steps.length - 1 && <div className={`flex-1 h-px ${step.done ? 'bg-success' : 'bg-border'}`} />}
            </React.Fragment>
          ))}
        </div>
        <div className="flex justify-between mt-1.5">
          {steps.map((step, i) => (
            <span key={i} className={`text-xs ${step.active ? 'text-primary font-medium' : step.done ? 'text-success' : 'text-text-tertiary'}`}>{step.label}</span>
          ))}
        </div>
      </section>

      <section>
        <h3 className="flex items-center gap-2 font-medium text-text-primary mb-3 text-sm">
          <Clock size={14} className="text-primary" />
          近期活动
        </h3>
        <div className="space-y-1">
          {[
            { title: '星耀X7上市预热', status: '进行中' },
            { title: '五一试驾季', status: '已完成' },
            { title: '品牌日直播', status: '已完成' },
          ].map((campaign) => (
            <div key={campaign.title} className="flex items-center justify-between p-2 rounded hover:bg-bg-hover transition-colors cursor-pointer group">
              <span className="text-sm text-text-secondary group-hover:text-primary transition-colors">{campaign.title}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded ${
                campaign.status === '进行中' ? 'bg-primary-light text-primary' : 'bg-bg-surface-alt text-text-tertiary'
              }`}>{campaign.status}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )

  const renderOutlinePanel = () => (
    <div className="p-4 space-y-5">
      <section>
        <h3 className="flex items-center gap-2 font-medium text-text-primary mb-3 text-sm">
          <Video size={14} className="text-primary" />
          内容大纲
        </h3>
        {outline && (
          <div className="space-y-4">
            <div className="border-l-2 border-primary-border ml-1 space-y-3">
              {outline.video.items.map((item, i) => (
                <div key={item.index} className="relative pl-4">
                  <div className={`absolute left-[-5px] top-1 w-2 h-2 rounded-full ring-2 ring-bg-surface ${
                    i === 0 ? 'bg-primary' : 'bg-text-tertiary'
                  }`} />
                  <div className="flex justify-between items-center">
                    <span className={`text-xs font-medium ${i === 0 ? 'text-primary' : 'text-text-tertiary'}`}>{item.duration}</span>
                    <span className="text-sm font-medium text-text-primary">{item.title}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-border space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-text-tertiary font-medium mb-1">
                <BookOpen size={12} />
                小红书图文
              </div>
              <div className="p-2 bg-bg-surface rounded border border-border-light space-y-1">
                {outline.image.pages.map((page) => (
                  <div key={page.index} className="flex items-center gap-2">
                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                      page.index === '封面' ? 'text-primary bg-primary-light' : 'text-text-tertiary bg-bg-surface-alt'
                    }`}>{page.index}</span>
                    <p className="text-xs text-text-primary truncate">{page.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <section>
        <h3 className="flex items-center gap-2 font-medium text-text-primary mb-2 text-sm">
          <Sliders size={14} className="text-primary" />
          生成设置
        </h3>
        <div className="space-y-1.5">
          <button className="w-full flex items-center justify-between p-2.5 rounded bg-bg-surface border border-border-light hover:border-primary-border transition-all group">
            <span className="text-sm text-text-secondary">生成语气：专业严谨</span>
            <ArrowRight size={12} className="text-text-tertiary group-hover:text-primary" />
          </button>
          <button className="w-full flex items-center justify-between p-2.5 rounded bg-bg-surface border border-border-light hover:border-primary-border transition-all group">
            <span className="text-sm text-text-secondary">包含关键词：L3, NOA</span>
            <ArrowRight size={12} className="text-text-tertiary group-hover:text-primary" />
          </button>
        </div>
      </section>
    </div>
  )

  const renderPreviewPanel = () => (
    <div className="p-4 space-y-5">
      <section>
        <h3 className="flex items-center gap-2 font-medium text-text-primary mb-3 text-sm">
          <Play size={14} className="text-primary" />
          内容预览
        </h3>
        {contents.map((content, i) => (
          <div key={i} className="mb-3 last:mb-0">
            <div className="text-sm font-medium text-text-secondary mb-1">{content.title}</div>
            <div className="bg-bg-surface-alt rounded p-2.5 text-sm text-text-primary line-clamp-4 border border-border-light leading-relaxed">
              {content.content.slice(0, 150)}...
            </div>
          </div>
        ))}
      </section>
    </div>
  )

  const renderDistributionPanel = () => (
    <div className="p-4 space-y-5">
      <section>
        <h3 className="flex items-center gap-2 font-medium text-text-primary mb-3 text-sm">
          <Send size={14} className="text-primary" />
          分发配置
        </h3>
        {distribution && (
          <div className="space-y-2">
            {distribution.channels.map((channel, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded bg-bg-surface border border-border-light">
                <div>
                  <div className="text-sm font-medium text-text-primary">{channel.name}</div>
                  <div className="text-xs text-text-tertiary">{channel.account}</div>
                </div>
                <span className="text-sm font-medium text-primary">{channel.scheduledTime}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )

  const panelMap: Record<string, () => React.ReactNode> = {
    direction: renderDefaultPanel,
    outline: renderOutlinePanel,
    generating: renderDefaultPanel,
    preview: renderPreviewPanel,
    distribute: renderDistributionPanel,
  }

  const showBottomAction = contentStep === 'outline' || contentStep === 'preview'

  return (
    <aside className={`${panelWidth} h-full bg-bg-surface border-l border-border flex flex-col z-40 overflow-hidden flex-shrink-0 transition-all duration-200`}>
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-xs font-medium text-text-tertiary uppercase tracking-wider">上下文</h2>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {(panelMap[contentStep] || renderDefaultPanel)()}
      </div>
      {showBottomAction && (
        <div className="p-4 border-t border-border">
          <button
            onClick={() => {
              if (contentStep === 'outline' && onConfirmOutline) onConfirmOutline()
              if (contentStep === 'preview' && onConfirmPreview) onConfirmPreview()
            }}
            className="w-full py-1.5 bg-primary text-text-inverse rounded font-medium text-sm hover:bg-primary-hover transition-all flex items-center justify-center gap-1.5 h-8"
          >
            <Rocket size={12} />
            {contentStep === 'outline' ? '确认并生成' : '确认并分发'}
          </button>
        </div>
      )}
    </aside>
  )
}
