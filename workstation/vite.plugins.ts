import type { Plugin } from 'vite'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// 简单的请求处理器
function simpleHandleRequest(req: any, res: any, apiFile: string) {
  if (apiFile === 'agent') {
    const body = req.body
    if (!body.input || typeof body.input !== 'string' || body.input.trim().length === 0) {
      res.statusCode = 400
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({
        success: false,
        error: 'INVALID_INPUT',
        message: '请求参数 "input" 不能为空',
      }))
      return
    }

    const mockResponse = {
      success: true,
      data: {
        intent: 'content_generation',
        intentScore: 0.95,
        keywords: ['电动', '摩托车', '推广'],
        directions: [
          {
            id: 'd1',
            label: '产品体验',
            title: '电动摩托车深度体验',
            description: '从用户角度出发，分享电动摩托车的真实骑行体验',
            channels: ['抖音', '小红书'],
            effect: '提升产品认知度',
            sellingPoints: ['长续航', '智能控制', '时尚外观'],
            recommended: true,
          },
          {
            id: 'd2',
            label: '场景营销',
            title: '城市通勤新选择',
            description: '展示电动摩托车在城市通勤中的便利性和经济性',
            channels: ['小红书', '微信'],
            effect: '吸引通勤人群',
            sellingPoints: ['便捷停车', '低成本', '环保'],
            recommended: false,
          },
          {
            id: 'd3',
            label: '技术解析',
            title: '电动摩托车技术亮点',
            description: '深度解析电动摩托车的核心技术和创新点',
            channels: ['抖音', 'B站'],
            effect: '建立技术口碑',
            sellingPoints: ['强劲动力', '智能互联', '安全制动'],
            recommended: false,
          },
        ],
        tools: [
          { name: '产品卖点提取 → 3项核心优势', status: 'done' },
          { name: '竞品分析', status: 'done' },
          { name: '生成内容方向', status: 'done' },
        ],
      },
    }

    res.json(mockResponse)
    return
  }
}

export function apiPlugin(): Plugin {
  return {
    name: 'vite-plugin-api-routes',

    // 在开发服务器启动时注册路由
    configureServer(server) {
      // POST /api/agent
      server.middlewares.use('/api/agent', (req, res, next) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method Not Allowed')
          return
        }

        let body = ''
        req.on('data', (chunk: Buffer) => {
          body += chunk.toString()
        })
        req.on('end', () => {
          try {
            const parsedBody = body ? JSON.parse(body) : {}
            const mockReq = {
              ...req,
              body: parsedBody,
            }

            const mockRes = {
              ...res,
              json(data: any) {
                res.statusCode = 200
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify(data))
              },
              status(code: number) {
                res.statusCode = code
                return this
              },
            }

            simpleHandleRequest(mockReq, mockRes, 'agent')
          } catch (error) {
            console.error('[Agent API] Error:', error)
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({
              success: false,
              error: 'INTERNAL_ERROR',
              message: error instanceof Error ? error.message : '服务器内部错误',
            }))
          }
        })
      })

      // GET /api/health - 健康检查端点
      server.middlewares.use('/api/health', (req, res) => {
        res.statusCode = 200
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }))
      })
    },
  }
}
