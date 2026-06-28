import { create } from 'zustand'
import type { Message, AgentState, ContentStep, ContentCategory } from '@/types'

interface Lead {
  id: string
  name: string
  source: string
  intent: number
  temperature: number
  lastContact: string
  status: string
  vehicle: string
  phone: string
  tags: string[]
}

interface AppState {
  messages: Message[]
  sessions: string[]
  agentState: AgentState
  contentStep: ContentStep
  selectedDirection: Record<string, unknown> | null
  outline: Record<string, unknown> | null
  contents: Record<string, unknown>[]
  distribution: Record<string, unknown> | null
  contextPanel: { open: boolean }
  sidebarCollapsed: boolean
  inputValue: string

  // Active agent & scene
  activeAgent: 'marketing' | 'sales' | 'operations' | 'service'
  setActiveAgent: (agent: 'marketing' | 'sales' | 'operations' | 'service') => void

  // Content category selection
  selectedCategory: ContentCategory | null
  setSelectedCategory: (category: ContentCategory | null) => void

  // Sales flow
  leadStep: 'overview' | 'prioritize' | 'script' | 'execute' | 'track'
  setLeadStep: (step: 'overview' | 'prioritize' | 'script' | 'execute' | 'track') => void
  selectedLead: Lead | null
  setSelectedLead: (lead: Lead | null) => void
  leadFollowUpCreated: boolean
  setLeadFollowUpCreated: (v: boolean) => void

  // Actions
  addMessage: (message: Message) => void
  setAgentState: (state: Partial<AgentState>) => void
  setContentStep: (step: ContentStep) => void
  setSelectedDirection: (direction: Record<string, unknown> | null) => void
  setOutline: (outline: Record<string, unknown> | null) => void
  setContents: (contents: Record<string, unknown>[]) => void
  setDistribution: (distribution: Record<string, unknown> | null) => void
  setInputValue: (value: string) => void
  clearMessages: () => void
}

export const useStore = create<AppState>((set) => ({
  messages: [],
  sessions: [],
  agentState: { status: 'idle', currentAgent: undefined, tools: [] },
  contentStep: 'direction',
  selectedDirection: null,
  outline: null,
  contents: [],
  distribution: null,
  contextPanel: { open: true },
  sidebarCollapsed: false,
  inputValue: '',

  selectedCategory: null,
  setSelectedCategory: (category) => set({ selectedCategory: category }),

  activeAgent: 'marketing',
  setActiveAgent: (agent) => set({
    activeAgent: agent,
    messages: [],
    contentStep: 'category',
    selectedDirection: null,
    outline: null,
    contents: [],
    distribution: null,
    leadStep: 'overview',
    selectedLead: null,
    leadFollowUpCreated: false,
    agentState: { status: 'idle', currentAgent: undefined, tools: [] },
    selectedCategory: null,
  }),

  leadStep: 'overview',
  setLeadStep: (step) => set({ leadStep: step }),
  selectedLead: null,
  setSelectedLead: (lead) => set({ selectedLead: lead }),
  leadFollowUpCreated: false,
  setLeadFollowUpCreated: (v) => set({ leadFollowUpCreated: v }),

  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setAgentState: (newState) => set((state) => ({ agentState: { ...state.agentState, ...newState } })),
  setContentStep: (step) => set({ contentStep: step }),
  setSelectedDirection: (direction) => set({ selectedDirection: direction }),
  setOutline: (outline) => set({ outline }),
  setContents: (contents) => set({ contents }),
  setDistribution: (distribution) => set({ distribution }),
  setInputValue: (value) => set({ inputValue: value }),
  clearMessages: () => set({ messages: [], contentStep: 'category', selectedDirection: null, outline: null, contents: [], distribution: null, leadStep: 'overview', selectedLead: null, leadFollowUpCreated: false, selectedCategory: null }),
}))
