import type { RequestHandler } from 'express'
import { aiAdapter } from '@/lib/adapter'
import type { ContentRequest, ContentResponse, ContentItemResponse, ErrorResponse, ApiResponse } from '@/types/api'

// POST /api/content
// 内容生成：基于大纲生成完整营销内容（含图片占位 URL）
const handleContent: RequestHandler = async (req, res) => {
  try {
    const body = req.body as ContentRequest

    // 参数校验
    if (!body.outline) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: '请求参数 "outline" 不能为空',
      } as ErrorResponse)
      return
    }

    if (!body.directionId || typeof body.directionId !== 'string') {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: '请求参数 "directionId" 不能为空',
      } as ErrorResponse)
      return
    }

    const response = await aiAdapter.generateContent(body)

    // 验证返回的内容格式
    if (!response.items || response.items.length === 0) {
      res.status(500).json({
        success: false,
        error: 'EMPTY_CONTENT',
        message: '内容生成结果为空',
      } as ErrorResponse)
      return
    }

    // 确保每个内容项都有正确的类型
    const validatedItems: ContentItemResponse[] = response.items.map((item) => ({
      type: item.type === 'video' ? 'video' : 'image',
      title: item.title || '未命名内容',
      content: item.content || '',
      progress: Math.min(100, Math.max(0, item.progress || 0)),
      thumbnail: item.thumbnail,
      images: item.images,
    }))

    res.json({
      success: true,
      data: {
        items: validatedItems,
        tools: response.tools,
      },
    } as ApiResponse<ContentResponse>)
  } catch (error) {
    console.error('[Content API] Error:', error)
    res.status(500).json({
      success: false,
      error: 'GENERATION_FAILED',
      message: error instanceof Error ? error.message : '服务器内部错误',
    } as ErrorResponse)
  }
}

export default { POST: handleContent }
