import type { RequestHandler } from 'express'
import { aiAdapter } from '@/lib/adapter'
import type { OutlineRequest, OutlineResponse, ErrorResponse, ApiResponse } from '@/types/api'

// POST /api/outline
// 大纲生成：基于选定方向生成内容大纲
const handleOutline: RequestHandler = async (req, res) => {
  try {
    const body = req.body as OutlineRequest

    // 参数校验
    if (!body.directionId || typeof body.directionId !== 'string') {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: '请求参数 "directionId" 不能为空',
      } as ErrorResponse)
      return
    }

    if (!body.channels || !Array.isArray(body.channels) || body.channels.length === 0) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: '请求参数 "channels" 必须为非空数组',
      } as ErrorResponse)
      return
    }

    const response = await aiAdapter.generateOutline(body)

    res.json({
      success: true,
      data: response,
    } as ApiResponse<OutlineResponse>)
  } catch (error) {
    console.error('[Outline API] Error:', error)
    const message = error instanceof Error ? error.message : '服务器内部错误'
    const statusCode = message.includes('not found') ? 404 : 500
    res.status(statusCode).json({
      success: false,
      error: 'GENERATION_FAILED',
      message,
    } as ErrorResponse)
  }
}

export default { POST: handleOutline }
