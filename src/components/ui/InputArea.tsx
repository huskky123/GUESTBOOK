'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Smile } from 'lucide-react'

interface InputAreaProps {
  onSubmit: (content: string) => Promise<void>
}

export default function InputArea({ onSubmit }: InputAreaProps) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-resize textarea height as user types
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }, [content])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = content.trim()
    if (!trimmed || trimmed.length > 200 || loading) return

    setLoading(true)
    try {
      await onSubmit(trimmed)
      setContent('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    } finally {
      setLoading(false)
    }
  }

  const charCount = content.length
  const isOverLimit = charCount > 200
  const isEmpty = content.trim().length === 0

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 glass-panel border-t border-stone-200/40 pb-safe shadow-[0_-8px_30px_rgb(0,0,0,0.015)] select-none">
      <div className="max-w-2xl mx-auto px-4 py-3">
        <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
          {/* Input field wrapper */}
          <div className="flex-1 relative flex flex-col">
            <textarea
              ref={textareaRef}
              rows={1}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="在这里留下对班级或同学的温馨问候吧..."
              disabled={loading}
              className="w-full py-2.5 pl-3.5 pr-20 rounded-2xl glass-input text-stone-800 placeholder-stone-400 text-sm font-medium resize-none max-h-[120px] min-h-[42px] leading-relaxed block focus:outline-none"
              style={{ overflowY: 'auto' }}
            />

            {/* Character counter / emoji icon */}
            <div className="absolute right-3.5 bottom-2.5 flex items-center gap-2">
              <span
                className={`text-[10px] font-bold tracking-wider ${
                  isOverLimit
                    ? 'text-rose-500'
                    : charCount > 180
                    ? 'text-amber-500'
                    : 'text-stone-400'
                }`}
              >
                {charCount}/200
              </span>
            </div>
          </div>

          {/* Send Button */}
          <button
            type="submit"
            disabled={isEmpty || isOverLimit || loading}
            className="flex items-center justify-center w-[42px] h-[42px] rounded-2xl bg-gradient-to-tr from-rose-400 to-indigo-500 text-white font-bold shadow-md shadow-rose-200/50 hover:opacity-95 hover:shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-30 disabled:pointer-events-none shrink-0"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4 fill-white" />
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
