// ===== API 请求/响应类型定义 =====

export interface AgentRequest {
  input: string
  context?: {
    vehicle?: string
    campaign?: string
  }
}

export interface AgentResponse {
  intent: string
  intentScore: number
  keywords: string[]
  directions: DirectionResponse[]
  tools?: ToolResult[]
}

export interface DirectionResponse {
  id: string
  label: string
  title: string
  description: string
  channels: string
  effect: string
  sellingPoints: string[]
  recommended?: boolean
}

export interface OutlineRequest {
  directionId: string
  directionLabel: string
  channels: string[]
  contentTypes?: ('video' | 'image' | 'text')[]
  vehicle?: string
}

export interface OutlineItemResponse {
  index: string
  title: string
  duration?: string
  content: string
  visual: string
}

export interface OutlineResponse {
  video?: {
    title: string
    items: OutlineItemResponse[]
    bgm: string
    tags: string[]
  }
  image?: {
    title: string
    pages: OutlineItemResponse[]
    style: string
    tags: string[]
  }
  text?: {
    title: string
    items: OutlineItemResponse[]
    tone: string
    tags: string[]
  }
  tools?: ToolResult[]
}

export interface ContentRequest {
  outline: OutlineResponse
  directionId: string
}

export interface ContentItemResponse {
  type: 'video' | 'image' | 'text'
  title: string
  content: string
  progress: number
  thumbnail?: string
  images?: string[]
  url?: string
}

export interface ContentResponse {
  items: ContentItemResponse[]
  tools?: ToolResult[]
}

export interface PublishRequest {
  contents: ContentItemResponse[]
  channels: ChannelConfig[]
  publishMode: 'scheduled' | 'immediate'
  scheduleTime?: string
}

export interface ChannelConfig {
  platform: string
  account: string
  scheduledTime: string
  status: 'pending' | 'scheduled' | 'published'
  options?: Record<string, unknown>
}

export interface PublishResponse {
  success: boolean
  channels: {
    platform: string
    account: string
    status: 'pending' | 'scheduled' | 'published'
    scheduledTime?: string
    postId?: string
  }[]
  monitorId?: string
  metrics?: PublishMetrics
}

export interface PublishMetrics {
  video?: {
    plays: number
    likes: number
    comments: number
    shares: number
    completionRate: number
  }
  image?: {
    views: number
    likes: number
    comments: number
    collects: number
    shares: number
  }
}

export interface ToolResult {
  name: string
  status: 'running' | 'done' | 'error'
  result?: string
}

export interface ErrorResponse {
  error: string
  message: string
  code?: string
}

export interface ApiResponse<T = Record<string, unknown>> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
