import type { RequestHandler } from 'express'
import { aiAdapter } from '@/lib/adapter'
import type { PublishRequest, PublishResponse, ErrorResponse, ApiResponse } from '@/types/api'

// POST /api/publish
// 分发配置：模拟多渠道（小红书、抖音、公众号、微博）分发流程
const handlePublish: RequestHandler = async (req, res) => {
  try {
    const body = req.body as PublishRequest

    // 参数校验
    if (!body.contents || !Array.isArray(body.contents) || body.contents.length === 0) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: '请求参数 "contents" 必须为非空数组',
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

    if (!body.publishMode || !['scheduled', 'immediate'].includes(body.publishMode)) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: '请求参数 "publishMode" 必须为 "scheduled" 或 "immediate"',
      } as ErrorResponse)
      return
    }

    // 验证渠道配置
    for (const channel of body.channels) {
      if (!channel.platform || !channel.account) {
        res.status(400).json({
          success: false,
          error: 'INVALID_CHANNEL',
          message: '渠道配置缺少 platform 或 account 字段',
        } as ErrorResponse)
        return
      }
    }

    // 定时发布需要 scheduleTime
    if (body.publishMode === 'scheduled' && !body.scheduleTime) {
      res.status(400).json({
        success: false,
        error: 'INVALID_INPUT',
        message: '定时发布需要指定 "scheduleTime"',
      } as ErrorResponse)
      return
    }

    const response = await aiAdapter.schedulePublish(body)

    res.json({
      success: true,
      data: response,
    } as ApiResponse<PublishResponse>)
  } catch (error) {
    console.error('[Publish API] Error:', error)
    res.status(500).json({
      success: false,
      error: 'PUBLISH_FAILED',
      message: error instanceof Error ? error.message : '服务器内部错误',
    } as ErrorResponse)
  }
}

export default { POST: handlePublish }
