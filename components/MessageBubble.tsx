'use client'

import { useState, useEffect } from 'react'
import { Copy, Check, Bot, User, ImageIcon, AlertTriangle } from 'lucide-react'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  model?: string
  timestamp: number
  isImage?: boolean
  imageUrl?: string
  isError?: boolean
}

interface MessageBubbleProps {
  message: Message
  isLatest?: boolean
}

// Extract language and code from a code block
function parseCodeBlocks(content: string) {
  const parts: Array<{ type: 'text' | 'code'; content: string; language?: string }> = []
  const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g
  let lastIndex = 0
  let match

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: content.slice(lastIndex, match.index) })
    }
    parts.push({
      type: 'code',
      language: match[1] || 'text',
      content: match[2].trim(),
    })
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < content.length) {
    parts.push({ type: 'text', content: content.slice(lastIndex) })
  }

  return parts
}

// Format inline markdown-like syntax to HTML
function formatInlineText(text: string): string {
  return text
    // Bold
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Headers
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    // Lists
    .replace(/^[-*] (.*$)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
    .replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
    // Blockquote
    .replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>')
    // Links
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    // Paragraph breaks
    .replace(/\n\n/g, '</p><p>')
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-zinc-800/80">
      {/* Code block header */}
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900/90 border-b border-zinc-800/50">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
          </div>
          <span className="text-xs font-mono text-zinc-500 ml-2 uppercase tracking-widest">
            {language}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono
                     text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800
                     transition-all duration-200"
        >
          {copied ? (
            <>
              <Check size={11} className="text-green-400" />
              <span className="text-green-400">Copied</span>
            </>
          ) : (
            <>
              <Copy size={11} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code content */}
      <pre className="p-4 overflow-x-auto !border-0 !rounded-none !m-0">
        <code className="text-sm text-zinc-300 font-mono leading-relaxed whitespace-pre">
          {code}
        </code>
      </pre>
    </div>
  )
}

function ImageMessage({ url, prompt }: { url: string; prompt: string }) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  return (
    <div className="mt-2">
      <div className="flex items-center gap-2 mb-2">
        <ImageIcon size={13} className="text-purple-400" />
        <span className="text-xs font-mono text-purple-400 tracking-wider">GENERATED IMAGE</span>
      </div>

      {error ? (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          <AlertTriangle size={16} />
          Failed to generate image. Try a different prompt.
        </div>
      ) : (
        <div className={`relative rounded-xl overflow-hidden border border-purple-500/20 transition-all duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/80">
              <div className="flex gap-1">
                <span className="typing-dot w-2 h-2 rounded-full bg-purple-400" />
                <span className="typing-dot w-2 h-2 rounded-full bg-purple-400" />
                <span className="typing-dot w-2 h-2 rounded-full bg-purple-400" />
              </div>
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={prompt}
            className="generated-image w-full max-w-md"
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
          />
          <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
            <p className="text-xs text-zinc-300 font-mono truncate opacity-70">{prompt}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-1">
      <span className="typing-dot w-2 h-2 rounded-full bg-cyber-blue" />
      <span className="typing-dot w-2 h-2 rounded-full bg-cyber-blue" />
      <span className="typing-dot w-2 h-2 rounded-full bg-cyber-blue" />
    </div>
  )
}

export default function MessageBubble({ message, isLatest }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const isStreaming = isLatest && message.role === 'assistant' && !message.content && !message.isError

  const parts = parseCodeBlocks(message.content)

  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div
      className={`message-appear flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}
    >
      {/* Avatar */}
      <div
        className={`
          flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center
          border text-xs font-mono mt-0.5
          ${isUser
            ? 'bg-cyber-blue/10 border-cyber-blue/30 text-cyber-blue'
            : 'bg-zinc-900 border-zinc-800 text-zinc-400'
          }
        `}
      >
        {isUser ? <User size={14} /> : <Bot size={14} className="text-cyber-blue-glow" />}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1 max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Header */}
        <div className={`flex items-center gap-2 ${isUser ? 'flex-row-reverse' : ''}`}>
          <span className="text-xs font-mono text-zinc-600 uppercase tracking-widest">
            {isUser ? 'You' : `TALONS${message.model ? ` · ${message.model}` : ''}`}
          </span>
          <span className="text-xs text-zinc-700 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
            {time}
          </span>
        </div>

        {/* Content */}
        <div
          className={`
            relative px-4 py-3 rounded-2xl text-sm leading-relaxed
            ${isUser
              ? 'bg-cyber-blue/10 border border-cyber-blue/20 text-zinc-200 rounded-tr-sm'
              : message.isError
                ? 'bg-red-950/30 border border-red-500/20 text-red-300 rounded-tl-sm'
                : 'bg-zinc-900/60 border border-zinc-800/60 text-zinc-300 rounded-tl-sm'
            }
          `}
        >
          {/* User message */}
          {isUser && (
            <div className="whitespace-pre-wrap break-words">
              {message.content}
            </div>
          )}

          {/* AI message */}
          {!isUser && (
            <>
              {isStreaming ? (
                <TypingIndicator />
              ) : message.isError ? (
                <div className="flex items-center gap-2">
                  <AlertTriangle size={14} />
                  <span>{message.content || 'An error occurred. Please try again.'}</span>
                </div>
              ) : message.isImage && message.imageUrl ? (
                <ImageMessage url={message.imageUrl} prompt={message.content} />
              ) : (
                <div className="ai-content">
                  {parts.map((part, i) =>
                    part.type === 'code' ? (
                      <CodeBlock
                        key={i}
                        language={part.language || 'text'}
                        code={part.content}
                      />
                    ) : (
                      <div
                        key={i}
                        dangerouslySetInnerHTML={{
                          __html: `<p>${formatInlineText(part.content)}</p>`,
                        }}
                      />
                    )
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
