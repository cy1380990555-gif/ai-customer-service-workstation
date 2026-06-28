import React from 'react'
import type { Message } from '@/types'

interface UserMessageProps { message: Message }

export function UserMessage({ message }: UserMessageProps) {
  return (
    <div className="flex justify-end animate-slide-up">
      <div className="max-w-[75%]">
        <div className="bg-user-bubble text-user-bubble-text px-4 py-2.5 rounded-lg rounded-tr-sm text-sm leading-relaxed shadow-sm hover:shadow-md transition-all duration-200">
          {message.content}
        </div>
      </div>
    </div>
  )
}
