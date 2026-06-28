export type AgentStatus = 'idle' | 'thinking' | 'executing' | 'waiting_input'

// ===== 内容类型分类 =====
export type ContentCategory = 'text' | 'image' | 'video'

export type ContentType = 
  // 文本类
  | 'article'           // 文章/博客
  | 'social_post'       // 社交短文
  | 'press_release'     // 新闻稿
  // 图片类
  | 'infographic'       // 信息图
  | 'product_photo'     // 产品图
  | 'lifestyle_photo'   // 生活方式图
  // 视频类
  | 'short_video'       // 短视频 (15-60s)
  | 'tutorial_video'    // 教程视频
  | 'promotional_video' // 宣传片
  | 'general'

// 内容类型分类映射
export const CONTENT_CATEGORY_MAP: Record<ContentType, ContentCategory> = {
  article: 'text',
  social_post: 'text',
  press_release: 'text',
  infographic: 'image',
  product_photo: 'image',
  lifestyle_photo: 'image',
  short_video: 'video',
  tutorial_video: 'video',
  promotional_video: 'video',
  general: 'text',
}

export type ContentStep = 'category' | 'direction' | 'outline' | 'generating' | 'preview' | 'distribute'

export type LeadStep = 'overview' | 'prioritize' | 'script' | 'execute' | 'track'

export type AgentType = 'marketing' | 'sales'

export type MessageRole = 'user' | 'agent' | 'system'

export interface ToolCall {
  name: string
  status: 'running' | 'done' | 'error'
  result?: string
}

export interface Card {
  type: 'direction' | 'outline' | 'progress' | 'video_preview' | 'image_preview' | 'distribution' | 'alert' | 'metric' | 'task' | 'lead_list' | 'lead_profile' | 'followup_script' | 'followup_task' | 'ai_call_result' | 'lead_alert' | 'content_category'
  data: Record<string, unknown>
}

export interface QuickAction {
  label: string
  action: string
}

export interface Message {
  id: string
  role: MessageRole
  content: string
  timestamp: string
  cards?: Card[]
  executionFlow?: ToolCall[]
  agentType?: AgentType
  quickActions?: QuickAction[]
}

export interface Direction {
  id: string
  label: string
  title: string
  description: string
  channels: string
  effect: string
  sellingPoints: string[]
  recommended?: boolean
}

export interface OutlineItem {
  index: string
  title: string
  duration?: string
  content: string
  visual: string
}

export interface Outline {
  video: {
    title: string
    items: OutlineItem[]
    bgm: string
    tags: string[]
  }
  image: {
    title: string
    pages: OutlineItem[]
    style: string
    tags: string[]
  }
}

export interface ContentItem {
  type: 'video' | 'image'
  title: string
  content: string
  progress: number
}

export interface Distribution {
  channels: {
    name: string
    account: string
    scheduledTime: string
    status: 'pending' | 'scheduled' | 'published'
  }[]
}

export interface ContentCategoryCard {
  category: ContentCategory
  label: string
  description: string
  icon: string
  examples: string[]
  recommended?: boolean
}

export interface ChatSession {
  id: string
  title: string
  lastMessage: string
  timestamp: string
}

export interface AgentState {
  status: AgentStatus
  currentAgent?: string
  tools?: ToolCall[]
}

export interface ContextPanelState {
  type: 'default' | 'outline' | 'preview' | 'distribution' | 'metrics' | 'lead_overview' | 'lead_profile' | 'lead_script' | 'lead_task'
  data?: Record<string, unknown>
}

// ===== 线索跟进相关类型 =====

export interface Interaction {
  date: string
  type: string
  result: string
  success: boolean
}

export interface Lead {
  id: string
  name: string
  source: string
  model: string
  intentScore: number
  status: 'new' | 'contacting' | 'test_drive' | 'negotiating' | 'ordered' | 'lost'
  urgencyReason?: string
  lastContact?: string
  daysSinceContact?: number
  profile?: LeadProfile
}

export interface LeadProfile {
  budget?: string
  focusPoints: string[]
  competitorActivity?: string
  interactions: Interaction[]
  keyQuote?: string
}

export interface FollowUpScript {
  channel: 'phone' | 'wechat' | 'sms'
  label: string
  content: string
  recommended?: boolean
}

export interface FollowUpTask {
  leadId: string
  leadName: string
  channel: string
  script: string
  nextReminder?: string
  status: 'pending' | 'completed' | 'rescheduled'
}

export interface AICallResult {
  leadId: string
  leadName: string
  callTime: string
  duration: string
  intentLevel: number
  purchaseTiming?: string
  focusPoints: string[]
  competitorInfo?: string
  keyQuote: string
  scripts: FollowUpScript[]
}

export interface LeadAlert {
  leadId: string
  leadName: string
  source: string
  intentScore: number
  lastContact: string
  daysSinceContact: number
  totalAttempts: number
  focusPoints: string[]
  riskLevel: 'high' | 'medium' | 'low'
  temperatureHistory: { date: string; temp: number; event: string }[]
}
