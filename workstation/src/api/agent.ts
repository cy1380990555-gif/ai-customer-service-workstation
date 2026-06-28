import type { RequestHandler } from 'express'
import { aiAdapter } from '@/lib/adapter'
import type { AgentRequest, AgentResponse, ErrorResponse, ApiResponse } from '@/types/api'

// POST /api/agent
// 意图识别：接收用户输入，返回营销意图和 3 个推荐方向
const handleAgent: RequestHandler = async (req, res) => {
  try {
    const body = req.body as AgentRequest

    // 参数校验
    if (!body.input || typeof body.input !== 'string' || body.input.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: '请求参数 "input" 不能为空',
      } as ErrorResponse)
      return
    }

    const response = await aiAdapter.detectIntent(body)

    res.json({
      success: true,
      data: response,
    } as ApiResponse<AgentResponse>)
  } catch (error) {
    console.error('[Agent API] Error:', error)
    res.status(500).json({
      success: false,
      error: 'INTERNAL_ERROR',
      message: error instanceof Error ? error.message : '服务器内部错误',
    } as ErrorResponse)
  }
}

export default { POST: handleAgent }
