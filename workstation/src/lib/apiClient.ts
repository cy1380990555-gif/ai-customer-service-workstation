import type {
  AgentRequest,
  AgentResponse,
  OutlineRequest,
  OutlineResponse,
  ContentRequest,
  ContentResponse,
  PublishRequest,
  PublishResponse,
  ApiResponse,
} from '@/types/api'

// ===== 通用 API 调用函数 =====

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || data.error || `HTTP ${response.status}`)
  }

  return data as ApiResponse<T>
}

// ===== Agent API =====

export async function callAgentApi(request: AgentRequest): Promise<AgentResponse> {
  const response = await apiFetch<AgentResponse>('/api/agent', {
    method: 'POST',
    body: JSON.stringify(request),
  })
  return response.data!
}

// ===== Outline API =====

export async function callOutlineApi(request: OutlineRequest): Promise<OutlineResponse> {
  const response = await apiFetch<OutlineResponse>('/api/outline', {
    method: 'POST',
    body: JSON.stringify(request),
  })
  return response.data!
}

// ===== Content API =====

export async function callContentApi(request: ContentRequest): Promise<ContentResponse> {
  const response = await apiFetch<ContentResponse>('/api/content', {
    method: 'POST',
    body: JSON.stringify(request),
  })
  return response.data!
}

// ===== Publish API =====

export async function callPublishApi(request: PublishRequest): Promise<PublishResponse> {
  const response = await apiFetch<PublishResponse>('/api/publish', {
    method: 'POST',
    body: JSON.stringify(request),
  })
  return response.data!
}

// ===== Health Check =====

export async function checkApiHealth(): Promise<{ status: string; timestamp: string }> {
  const response = await apiFetch<{ status: string; timestamp: string }>('/api/health')
  return response.data!
}
