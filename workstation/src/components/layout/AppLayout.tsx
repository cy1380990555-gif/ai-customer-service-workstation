import React from 'react'
import { Sidebar } from './Sidebar'
import { ContextPanel } from './ContextPanel'

interface AppLayoutProps {
  children: React.ReactNode
  onQuickPrompt?: (prompt: string) => void
  onConfirmOutline?: () => void
  onConfirmPreview?: () => void
}

export function AppLayout({ children, onQuickPrompt, onConfirmOutline, onConfirmPreview }: AppLayoutProps) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg-base" style={{ fontFamily: 'var(--font-body)' }}>
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 bg-bg-base relative">
        {children}
      </main>
      <ContextPanel
        onQuickPrompt={onQuickPrompt}
        onConfirmOutline={onConfirmOutline}
        onConfirmPreview={onConfirmPreview}
      />
    </div>
  )
}
