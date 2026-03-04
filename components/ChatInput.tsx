'use client'

import { useState, useRef, KeyboardEvent } from 'react'
import { Send, ImageIcon, Mic, Paperclip } from 'lucide-react'

interface ChatInputProps {
  onSend: (message: string) => void
  isLoading: boolean
  disabled?: boolean
}

export default function ChatInput({ onSend, isLoading, disabled }: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const isImagePrompt = value.trimStart().startsWith('/image')

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || isLoading || disabled) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = () => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`
  }

  return (
    <div className="relative">
      {/* Image mode indicator */}
      {isImagePrompt && (
        <div className="flex items-center gap-2 mb-2 px-1">
          <ImageIcon size={13} className="text-cyber-blue-glow" />
          <span className="text-xs text-cyber-blue-glow font-mono tracking-wider">
            IMAGE GENERATION MODE
          </span>
          <span className="text-xs text-zinc-500 ml-1">
            — powered by Pollinations
          </span>
        </div>
      )}

      {/* Main input container */}
      <div
        className={`
          relative flex items-end gap-3 p-3 rounded-2xl
          glass border transition-all duration-300
          ${isImagePrompt
            ? 'border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.15)]'
            : 'border-zinc-800/80 hover:border-zinc-700/80 focus-within:border-cyber-blue/40 focus-within:shadow-[0_0_20px_rgba(37,99,235,0.12)]'
          }
        `}
      >
        {/* Left icon */}
        <div className="flex-shrink-0 mb-1 opacity-40 hover:opacity-70 transition-opacity cursor-pointer">
          <Paperclip size={17} className="text-zinc-400" />
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          disabled={isLoading || disabled}
          placeholder={isLoading ? 'TALONS is thinking...' : 'Ask anything — or /image [prompt] to generate art'}
          rows={1}
          className={`
            flex-1 resize-none bg-transparent outline-none
            text-sm leading-relaxed text-zinc-200
            placeholder:text-zinc-600 font-body
            disabled:opacity-50 disabled:cursor-not-allowed
            min-h-[24px] max-h-[160px]
            ${isImagePrompt ? 'text-purple-300' : ''}
          `}
          style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
        />

        {/* Right controls */}
        <div className="flex items-center gap-2 flex-shrink-0 mb-0.5">
          {/* Mic button */}
          <button
            type="button"
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 transition-all duration-200"
            title="Voice input (coming soon)"
          >
            <Mic size={15} />
          </button>

          {/* Send button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={!value.trim() || isLoading || disabled}
            className={`
              group relative flex items-center justify-center
              w-8 h-8 rounded-xl font-medium text-sm
              transition-all duration-200 active:scale-95
              disabled:opacity-30 disabled:cursor-not-allowed
              ${value.trim() && !isLoading
                ? isImagePrompt
                  ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_16px_rgba(168,85,247,0.4)]'
                  : 'bg-cyber-blue hover:bg-cyber-blue-light text-white shadow-[0_0_16px_rgba(37,99,235,0.5)]'
                : 'bg-zinc-800 text-zinc-500'
              }
            `}
          >
            {isLoading ? (
              <span className="flex gap-0.5">
                <span className="typing-dot w-1 h-1 rounded-full bg-current" />
                <span className="typing-dot w-1 h-1 rounded-full bg-current" />
                <span className="typing-dot w-1 h-1 rounded-full bg-current" />
              </span>
            ) : (
              <Send size={14} className="translate-x-px" />
            )}
          </button>
        </div>
      </div>

      {/* Footer hints */}
      <div className="flex items-center justify-between mt-2 px-1">
        <span className="text-xs text-zinc-600 font-mono">
          {isImagePrompt ? '/image [description]' : 'Enter ↵ to send · Shift+Enter for newline'}
        </span>
        <span className="text-xs text-zinc-700 font-mono">
          {value.length > 0 && `${value.length} chars`}
        </span>
      </div>
    </div>
  )
}
