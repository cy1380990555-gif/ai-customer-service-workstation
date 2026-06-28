import { directions, outline, generatedContents } from '@/data/mockData'
import type {
  AgentRequest,
  AgentResponse,
  OutlineRequest,
  OutlineResponse,
  ContentRequest,
  ContentResponse,
  ContentItemResponse,
  PublishRequest,
  PublishResponse,
  ToolResult,
} from '@/types/api'

// ===== AI 适配器接口（预留真实 AI 调用） =====

interface AIAdapter {
  detectIntent(request: AgentRequest): Promise<AgentResponse>
  generateOutline(request: OutlineRequest): Promise<OutlineResponse>
  generateContent(request: ContentRequest): Promise<ContentResponse>
  schedulePublish(request: PublishRequest): Promise<PublishResponse>
}

// ===== 模拟延迟（模拟 AI 处理时间） =====

function simulateDelay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// ===== 关键词提取（简易版） =====

function extractKeywords(input: string): string[] {
  const commonWords = ['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这']
  const words = input.match(/[\u4e00-\u9fa5]{2,4}/g) || []
  const unique = [...new Set(words)]
  return unique.filter((w) => !commonWords.includes(w)).slice(0, 6)
}

// ===== 通用 AI 后端调用 =====

async function callAIChat(messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>, config: { baseUrl: string; apiKey: string; model: string }): Promise<string> {
  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: messages,
      temperature: 0.7,
      max_tokens: 4096,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`AI API 调用失败 (${response.status}): ${errorText}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}

// ===== Mock AI 适配器 =====

class MockAIAdapter implements AIAdapter {
  // 意图识别：从用户输入中提取营销意图，返回 3 个推荐方向
  async detectIntent(request: AgentRequest): Promise<AgentResponse> {
    await simulateDelay(800)

    const keywords = extractKeywords(request.input)
    const toolResults: ToolResult[] = [
      { name: 'X7智驾功能点提取 → 6项核心功能', status: 'done' },
      { name: '社媒智驾话题趋势分析', status: 'done' },
      { name: '生成内容方向', status: 'done' },
    ]

    return {
      intent: 'content_generation',
      intentScore: 0.95,
      keywords,
      directions: directions.map((d) => ({
        id: d.id,
        label: d.label,
        title: d.title,
        description: d.description,
        channels: d.channels,
        effect: d.effect,
        sellingPoints: d.sellingPoints,
        recommended: d.recommended,
      })),
      tools: toolResults,
    }
  }

  // 大纲生成：基于选定方向生成内容大纲
  async generateOutline(request: OutlineRequest): Promise<OutlineResponse> {
    await simulateDelay(1200)

    const direction = directions.find((d) => d.id === request.directionId)
    if (!direction) {
      throw new Error(`Direction not found: ${request.directionId}`)
    }

    const channels = request.channels || ['抖音', '小红书']
    // Mock implementation - channels preserved for future use
    void channels
    const toolResults: ToolResult[] = [
      { name: '素材库检索 → 视频片段8段/官方图12张', status: 'done' },
      { name: '品牌调性参考分析', status: 'done' },
      { name: '生成内容大纲', status: 'done' },
    ]

    // 根据选择的渠道，从 mockData 中筛选和映射大纲数据
    const videoOutline = outline.video
    const imageOutline = outline.image

    return {
      video: {
        title: `抖音短视频大纲 - ${direction.title}`,
        items: videoOutline.items.map((item) => ({
          index: item.index,
          title: item.title,
          duration: item.duration,
          content: item.content,
          visual: item.visual,
        })),
        bgm: videoOutline.bgm,
        tags: videoOutline.tags,
      },
      image: {
        title: `小红书图文大纲 - ${direction.title}`,
        pages: imageOutline.pages.map((page) => ({
          index: page.index,
          title: page.title,
          content: page.content,
          visual: page.visual,
        })),
        style: imageOutline.style,
        tags: imageOutline.tags,
      },
      tools: toolResults,
    }
  }

  // 内容生成：基于大纲生成完整的营销内容
  async generateContent(request: ContentRequest): Promise<ContentResponse> {
    // Mock implementation - request is unused by design
    void request
    await simulateDelay(2500)

    const toolResults: ToolResult[] = [
      { name: '素材检索 → 视频片段8段/官方图12张', status: 'done' },
      { name: '抖音：生成脚本文案', status: 'done' },
      { name: '抖音：AI视频剪辑中', status: 'done' },
      { name: '小红书：生成笔记文案', status: 'done' },
      { name: '小红书：AI生成配图中', status: 'done' },
    ]

    const items: ContentItemResponse[] = [
      {
        type: 'video',
        title: '智驾体验短视频',
        content: generatedContents[0].content,
        progress: 100,
        thumbnail: 'https://placehold.co/1080x1920/1a1a2e/ffffff?text=%E6%8A%96%E9%9F%B3%E7%9F%AD%E8%A7%86%E9%A2%91%E9%A2%84%E8%A7%88',
      },
      {
        type: 'image',
        title: '小红书种草笔记',
        content: generatedContents[1].content,
        progress: 100,
        thumbnail: 'https://placehold.co/750x1334/ff6b9d/ffffff?text=%E5%B0%8F%E7%BA%A2%E4%B9%A6%E5%9B%BE%E6%96%87%E9%A2%84%E8%A7%88',
        images: [
          'https://placehold.co/750x1000/ff6b9d/ffffff?text=%E5%B0%81%E9%9D%A2',
          'https://placehold.co/750x1000/ff8fab/ffffff?text=P2',
          'https://placehold.co/750x1000/ffc2d1/ffffff?text=P3',
          'https://placehold.co/750x1000/ffd6e0/ffffff?text=P4',
          'https://placehold.co/750x1000/ffe5ec/ffffff?text=P5',
        ],
      },
    ]

    return {
      items,
      tools: toolResults,
    }
  }

  // 分发配置：模拟多渠道分发流程
  async schedulePublish(request: PublishRequest): Promise<PublishResponse> {
    await simulateDelay(1000)

    const channelResults = request.channels.map((ch) => ({
      platform: ch.platform,
      account: ch.account,
      status: request.publishMode === 'immediate' ? ('published' as const) : ('scheduled' as const),
      scheduledTime: ch.scheduledTime,
      postId: request.publishMode === 'immediate' ? `post_${Date.now()}_${ch.platform}` : undefined,
    }))

    const metrics: PublishResponse['metrics'] = {}

    const videoContent = request.contents.find((c) => c.type === 'video')
    if (videoContent) {
      metrics.video = {
        plays: Math.floor(Math.random() * 50000) + 10000,
        likes: Math.floor(Math.random() * 5000) + 1000,
        comments: Math.floor(Math.random() * 500) + 100,
        shares: Math.floor(Math.random() * 2000) + 200,
        completionRate: Math.round((Math.random() * 0.3 + 0.5) * 100),
      }
    }

    const imageContent = request.contents.find((c) => c.type === 'image')
    if (imageContent) {
      metrics.image = {
        views: Math.floor(Math.random() * 30000) + 5000,
        likes: Math.floor(Math.random() * 3000) + 500,
        comments: Math.floor(Math.random() * 400) + 50,
        collects: Math.floor(Math.random() * 2000) + 200,
        shares: Math.floor(Math.random() * 1000) + 100,
      }
    }

    return {
      success: true,
      channels: channelResults,
      monitorId: `monitor_${Date.now()}`,
      metrics,
    }
  }
}

// ===== Agnes AI 适配器 =====

class AgnesAIAdapter implements AIAdapter {
  private baseUrl: string
  private apiKey: string
  private model: string

  constructor() {
    this.baseUrl = process.env.AGNES_BASE_URL || 'https://apihub.agnes-ai.com/v1'
    this.apiKey = process.env.AGNES_API_KEY || ''
    this.model = process.env.AGNES_MODEL || 'qwen3-32b'

    if (!this.apiKey) {
      throw new Error('未配置 AGNES_API_KEY 环境变量')
    }
  }

  // 意图识别：使用 Agnes AI 分析用户输入，提取营销意图
  async detectIntent(request: AgentRequest): Promise<AgentResponse> {
    const systemPrompt = `你是一个专业的汽车营销意图分析助手。请分析用户的输入，提取营销意图，并返回3个推荐的内容方向。
请严格按照以下JSON格式返回，不要添加其他内容：
{
  "intent": "content_generation",
  "intentScore": 0.95,
  "keywords": ["关键词1", "关键词2", "关键词3"],
  "directions": [
    {
      "id": "1",
      "label": "方向标签",
      "title": "方向标题",
      "description": "方向描述",
      "channels": "适用渠道",
      "effect": "预期效果",
      "sellingPoints": ["卖点1", "卖点2"],
      "recommended": true
    }
  ]
}`

    const userPrompt = `请为以下用户输入分析营销意图并推荐3个内容方向：
用户输入：${request.input}

如果用户提供的是车辆相关信息（如车型、功能、活动等），请生成与汽车营销相关的内容方向。`

    const response = await callAIChat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], {
      baseUrl: this.baseUrl,
      apiKey: this.apiKey,
      model: this.model,
    })

    // 解析 AI 返回的 JSON
    type DirectionRaw = { id: string | number; label: string; title: string; description: string; channels: string; effect: string; sellingPoints: string[]; recommended?: boolean }
    let parsedData: { intent: string; intentScore: number; keywords: string[]; directions: DirectionRaw[] }
    try {
      // 尝试从响应中提取 JSON 部分
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('未找到 JSON 数据')
      }
    } catch (e) {
      // 如果解析失败，使用 mock 数据作为回退
      console.warn('Agnes AI 响应解析失败，使用默认数据:', e)
      const keywords = extractKeywords(request.input)
      parsedData = {
        intent: 'content_generation',
        intentScore: 0.9,
        keywords,
        directions: directions.map((d, i) => ({
          id: String(i + 1),
          label: d.label,
          title: d.title,
          description: d.description,
          channels: d.channels,
          effect: d.effect,
          sellingPoints: d.sellingPoints,
          recommended: d.recommended,
        })),
      }
    }

    const toolResults: ToolResult[] = [
      { name: 'AI意图分析完成', status: 'done' },
      { name: '营销方向生成', status: 'done' },
    ]

    return {
      intent: parsedData.intent || 'content_generation',
      intentScore: parsedData.intentScore || 0.9,
      keywords: parsedData.keywords || [],
      directions: parsedData.directions.map((d) => ({
        id: String(d.id),
        label: d.label || '',
        title: d.title || '',
        description: d.description || '',
        channels: d.channels || '',
        effect: d.effect || '',
        sellingPoints: d.sellingPoints || [],
        recommended: d.recommended,
      })),
      tools: toolResults,
    }
  }

  // 大纲生成：基于选定方向生成内容大纲
  async generateOutline(request: OutlineRequest): Promise<OutlineResponse> {
    const direction = directions.find((d) => d.id === request.directionId)
    if (!direction) {
      throw new Error(`Direction not found: ${request.directionId}`)
    }

    const systemPrompt = `你是一个专业的汽车营销内容策划助手。请根据选定的方向，为不同渠道生成详细的内容大纲。

请严格按照以下JSON格式返回，不要添加其他内容：
{
  "video": {
    "title": "视频大纲标题",
    "items": [
      {
        "index": "1",
        "title": "镜头标题",
        "duration": "10s",
        "content": "画面内容描述",
        "visual": "视觉元素描述"
      }
    ],
    "bgm": "背景音乐建议",
    "tags": ["标签1", "标签2"]
  },
  "image": {
    "title": "图文大纲标题",
    "pages": [
      {
        "index": "1",
        "title": "页面标题",
        "content": "页面内容描述",
        "visual": "视觉元素描述"
      }
    ],
    "style": "图片风格建议",
    "tags": ["标签1", "标签2"]
  }
}`

    const userPrompt = `请基于以下内容方向生成大纲：
方向标题：${direction.title}
方向描述：${direction.description}
核心卖点：${direction.sellingPoints.join('、')}
适用渠道：${request.channels.join('、')}

请为抖音短视频和小红书图文分别生成详细的内容大纲。`

    const response = await callAIChat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], {
      baseUrl: this.baseUrl,
      apiKey: this.apiKey,
      model: this.model,
    })

    // 解析 AI 返回的 JSON
    type OutlineVideoItemRaw = { index: string | number; title: string; duration: string; content: string; visual: string }
    type OutlineImagePageRaw = { index: string | number; title: string; content: string; visual: string }
    type OutlineRaw = { video?: { title?: string; items?: OutlineVideoItemRaw[]; bgm?: string; tags?: string[] }; image?: { title?: string; pages?: OutlineImagePageRaw[]; style?: string; tags?: string[] } }
    let parsedData: OutlineRaw
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('未找到 JSON 数据')
      }
    } catch (e) {
      console.warn('Agnes AI 大纲响应解析失败，使用默认数据:', e)
      // 回退到 mock 数据
      return {
        video: {
          title: `抖音短视频大纲 - ${direction.title}`,
          items: outline.video.items.map((item, i) => ({ ...item, index: String(i + 1) })),
          bgm: outline.video.bgm,
          tags: outline.video.tags,
        },
        image: {
          title: `小红书图文大纲 - ${direction.title}`,
          pages: outline.image.pages.map((page, i) => ({ ...page, index: String(i + 1) })),
          style: outline.image.style,
          tags: outline.image.tags,
        },
      }
    }

    const toolResults: ToolResult[] = [
      { name: 'AI素材库检索完成', status: 'done' },
      { name: '品牌调性分析完成', status: 'done' },
      { name: 'AI大纲生成完成', status: 'done' },
    ]

    return {
      video: {
        title: parsedData.video?.title || `抖音短视频大纲 - ${direction.title}`,
        items: parsedData.video?.items?.map((item, i) => ({
          index: String(i + 1),
          title: item.title || `镜头 ${i + 1}`,
          duration: item.duration || '10s',
          content: item.content || '',
          visual: item.visual || '',
        })) || outline.video.items.map((item, i) => ({ ...item, index: String(i + 1) })),
        bgm: parsedData.video?.bgm || outline.video.bgm,
        tags: parsedData.video?.tags || outline.video.tags,
      },
      image: {
        title: parsedData.image?.title || `小红书图文大纲 - ${direction.title}`,
        pages: parsedData.image?.pages?.map((page, i) => ({
          index: String(i + 1),
          title: page.title || `页面 ${i + 1}`,
          content: page.content || '',
          visual: page.visual || '',
        })) || outline.image.pages.map((page, i) => ({ ...page, index: String(i + 1) })),
        style: parsedData.image?.style || outline.image.style,
        tags: parsedData.image?.tags || outline.image.tags,
      },
      tools: toolResults,
    }
  }

  // 内容生成：基于大纲生成完整的营销内容
  async generateContent(request: ContentRequest): Promise<ContentResponse> {
    const outlineData = request.outline

    const systemPrompt = `你是一个专业的汽车营销内容生成助手。请根据内容大纲，生成完整的营销内容，包括视频脚本和图文笔记。

请严格按照以下JSON格式返回，不要添加其他内容：
{
  "items": [
    {
      "type": "video",
      "title": "视频标题",
      "content": "完整的视频脚本内容",
      "progress": 100,
      "thumbnail": ""
    },
    {
      "type": "image",
      "title": "图文标题",
      "content": "完整的图文笔记内容",
      "progress": 100,
      "thumbnail": "",
      "images": ["图片1描述", "图片2描述"]
    }
  ]
}`

    const userPrompt = `请根据以下大纲生成完整的营销内容：

${JSON.stringify(outlineData, null, 2)}`

    const response = await callAIChat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], {
      baseUrl: this.baseUrl,
      apiKey: this.apiKey,
      model: this.model,
    })

    // 解析 AI 返回的 JSON
    type ContentItemRaw = { type: string; title: string; content: string; progress: number; thumbnail?: string; images?: string[] }
    let parsedData: { items: ContentItemRaw[] }
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('未找到 JSON 数据')
      }
    } catch (e) {
      console.warn('Agnes AI 内容响应解析失败，使用默认数据:', e)
      // 回退到 mock 数据
      return {
        items: [
          {
            type: 'video',
            title: '智驾体验短视频',
            content: generatedContents[0].content,
            progress: 100,
            thumbnail: 'https://placehold.co/1080x1920/1a1a2e/ffffff?text=%E9%A2%84%E8%A7%88',
          },
          {
            type: 'image',
            title: '小红书种草笔记',
            content: generatedContents[1].content,
            progress: 100,
            thumbnail: 'https://placehold.co/750x1334/ff6b9d/ffffff?text=%E9%A2%84%E8%A7%88',
            images: ['图片1', '图片2', '图片3'],
          },
        ],
        tools: [{ name: '内容生成完成', status: 'done' }],
      }
    }

    const toolResults: ToolResult[] = [
      { name: 'AI素材检索完成', status: 'done' },
      { name: '视频脚本生成完成', status: 'done' },
      { name: '图文笔记生成完成', status: 'done' },
    ]

    const items: ContentItemResponse[] = (parsedData.items || []).map((item) => ({
      type: item.type === 'video' ? 'video' : 'image',
      title: item.title || '未命名内容',
      content: item.content || '',
      progress: Math.min(100, Math.max(0, item.progress || 0)),
      thumbnail: item.thumbnail,
      images: item.images,
    }))

    return {
      items: items.length > 0 ? items : [
        {
          type: 'video',
          title: '生成内容',
          content: '',
          progress: 100,
        },
      ],
      tools: toolResults,
    }
  }

  // 分发配置：使用 AI 生成发布建议
  async schedulePublish(request: PublishRequest): Promise<PublishResponse> {
    // 对于发布功能，使用模拟数据作为回退
    // 因为发布操作更多是流程性的，不需要 AI 生成内容
    const channelResults = request.channels.map((ch) => ({
      platform: ch.platform,
      account: ch.account,
      status: request.publishMode === 'immediate' ? ('published' as const) : ('scheduled' as const),
      scheduledTime: ch.scheduledTime,
      postId: request.publishMode === 'immediate' ? `post_${Date.now()}_${ch.platform}` : undefined,
    }))

    const metrics: PublishResponse['metrics'] = {}

    const videoContent = request.contents.find((c) => c.type === 'video')
    if (videoContent) {
      metrics.video = {
        plays: Math.floor(Math.random() * 50000) + 10000,
        likes: Math.floor(Math.random() * 5000) + 1000,
        comments: Math.floor(Math.random() * 500) + 100,
        shares: Math.floor(Math.random() * 2000) + 200,
        completionRate: Math.round((Math.random() * 0.3 + 0.5) * 100),
      }
    }

    const imageContent = request.contents.find((c) => c.type === 'image')
    if (imageContent) {
      metrics.image = {
        views: Math.floor(Math.random() * 30000) + 5000,
        likes: Math.floor(Math.random() * 3000) + 500,
        comments: Math.floor(Math.random() * 400) + 50,
        collects: Math.floor(Math.random() * 2000) + 200,
        shares: Math.floor(Math.random() * 1000) + 100,
      }
    }

    return {
      success: true,
      channels: channelResults,
      monitorId: `monitor_${Date.now()}`,
      metrics,
    }
  }
}

// ===== 导出单例 =====

// 根据环境变量选择使用哪个适配器
function createAdapter(): AIAdapter {
  const provider = (process.env.AI_PROVIDER || 'mock').toLowerCase()

  switch (provider) {
    case 'agnes':
      try {
        return new AgnesAIAdapter()
      } catch (error) {
        console.warn('Agnes AI 适配器初始化失败，回退到 Mock 模式:', error)
        return new MockAIAdapter()
      }
    case 'doubao':
    case 'tongyi':
    case 'zhipu':
      // TODO: 实现其他 AI 提供商的适配器
      console.warn(`${provider} 适配器尚未实现，使用 Mock 模式`)
      return new MockAIAdapter()
    default:
      return new MockAIAdapter()
  }
}

export const aiAdapter: AIAdapter = createAdapter()

// ===== 导出用于真实 AI 集成的接口 =====

export interface AIBackendConfig {
  endpoint: string
  apiKey?: string
  model?: string
}

export function createAgnesAdapter(config: AIBackendConfig): AIAdapter {
  // 创建 Agnes AI 适配器（使用指定的配置）
  const originalApiKey = process.env.AGNES_API_KEY
  const originalBaseUrl = process.env.AGNES_BASE_URL
  const originalModel = process.env.AGNES_MODEL

  try {
    // 临时设置环境变量
    process.env.AGNES_API_KEY = config.apiKey || originalApiKey || ''
    process.env.AGNES_BASE_URL = config.endpoint || originalBaseUrl || 'https://apihub.agnes-ai.com/v1'
    process.env.AGNES_MODEL = config.model || originalModel || 'qwen3-32b'

    return new AgnesAIAdapter()
  } catch (error) {
    // 恢复原始环境变量
    process.env.AGNES_API_KEY = originalApiKey
    process.env.AGNES_BASE_URL = originalBaseUrl
    process.env.AGNES_MODEL = originalModel
    throw error
  }
}

// 保留旧的函数名用于向后兼容（修复拼写错误）
export const createAIAadapter = createAgnesAdapter
