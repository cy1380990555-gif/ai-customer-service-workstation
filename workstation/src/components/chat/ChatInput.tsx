import React from 'react'
import { useStore } from '@/store/useStore'
import { Send, Mic, Paperclip } from 'lucide-react'

interface ChatInputProps { onSend: (message: string) => void }

export function ChatInput({ onSend }: ChatInputProps) {
  const { inputValue, setInputValue, agentState } = useStore()
  const isActive = agentState.status === 'thinking' || agentState.status === 'executing'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim() && !isActive) { onSend(inputValue.trim()); setInputValue('') }
  }
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e) }
  }

  return (
    <div className="px-6 pb-4 pt-2 flex justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-3xl bg-bg-surface border border-border p-1 rounded-lg flex items-center gap-1 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
        <button type="button" className="w-8 h-8 flex items-center justify-center rounded hover:bg-bg-hover transition-colors text-text-tertiary shrink-0">
          <Paperclip size={16} strokeWidth={1.5} />
        </button>
        <textarea
          value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyDown}
          placeholder="输入消息..." rows={1}
          className="flex-1 py-1.5 px-2 bg-transparent border-none focus:ring-0 text-text-primary placeholder:text-text-tertiary text-sm resize-none outline-none leading-relaxed"
          style={{ maxHeight: '80px' }}
          onInput={(e) => { const t = e.target as HTMLTextAreaElement; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 80) + 'px' }}
        />
        <button type="button" className="w-8 h-8 flex items-center justify-center rounded hover:bg-bg-hover transition-colors text-text-tertiary shrink-0">
          <Mic size={16} strokeWidth={1.5} />
        </button>
        <button type="submit" disabled={!inputValue.trim() || isActive}
          className="w-8 h-8 bg-primary rounded flex items-center justify-center text-text-inverse hover:bg-primary-hover active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0">
          <Send size={14} />
        </button>
      </form>
    </div>
  )
}
