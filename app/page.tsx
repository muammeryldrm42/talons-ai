'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Zap,
  Cpu,
  Wind,
  Settings,
  Github,
  MessageSquare,
  Menu,
  X,
  Sparkles,
} from 'lucide-react'
import ChatInput from '@/components/ChatInput'
import MessageBubble, { type Message } from '@/components/MessageBubble'

// ─── Types ───────────────────────────────────────────────────────────────────

interface Chat {
  id: string
  title: string
  messages: Message[]
  model: string
  createdAt: number
}

type ModelId = 'gpt-4o' | 'llama-3' | 'mistral'

interface ModelConfig {
  id: ModelId
  label: string
  desc: string
  icon: React.ReactNode
  color: string
}

// ─── Constants ───────────────────────────────────────────────────────────────

const MODELS: ModelConfig[] = [
  {
    id: 'gpt-4o',
    label: 'GPT-4o',
    desc: 'OpenAI flagship',
    icon: <Zap size={14} />,
    color: 'text-emerald-400',
  },
  {
    id: 'llama-3',
    label: 'Llama 3',
    desc: 'Meta open source',
    icon: <Cpu size={14} />,
    color: 'text-orange-400',
  },
  {
    id: 'mistral',
    label: 'Mistral',
    desc: 'Fast & efficient',
    icon: <Wind size={14} />,
    color: 'text-sky-400',
  },
]

const WELCOME_PROMPTS = [
  { label: 'Explain quantum entanglement simply', icon: '⚛️' },
  { label: 'Write a Python web scraper', icon: '🐍' },
  { label: '/image a neon cyberpunk city at midnight', icon: '🎨' },
  { label: 'Debug my React useState hook', icon: '⚛' },
]

const STORAGE_KEY = 'talons-ai-chats'
const ACTIVE_KEY = 'talons-ai-active'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function createNewChat(model: ModelId = 'gpt-4o'): Chat {
  return {
    id: generateId(),
    title: 'New conversation',
    messages: [],
    model,
    createdAt: Date.now(),
  }
}

function deriveChatTitle(content: string): string {
  const clean = content.replace(/^\/image\s*/i, '').trim()
  return clean.length > 42 ? clean.slice(0, 42) + '…' : clean
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<ModelId>('gpt-4o')
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // ── Persistence ──────────────────────────────────────────────────────────

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const activeId = localStorage.getItem(ACTIVE_KEY)
      if (stored) {
        const parsed: Chat[] = JSON.parse(stored)
        setChats(parsed)
        if (activeId && parsed.find(c => c.id === activeId)) {
          setActiveChatId(activeId)
          setSelectedModel((parsed.find(c => c.id === activeId)?.model ?? 'gpt-4o') as ModelId)
        } else if (parsed.length > 0) {
          setActiveChatId(parsed[0].id)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  useEffect(() => {
    if (!mounted) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chats))
      if (activeChatId) localStorage.setItem(ACTIVE_KEY, activeChatId)
    } catch {
      // storage full or blocked
    }
  }, [chats, activeChatId, mounted])

  // ── Scroll to bottom ────────────────────────────────────────────────────

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const activeChat = chats.find(c => c.id === activeChatId) ?? null
  const activeMessages = activeChat?.messages ?? []

  useEffect(() => {
    scrollToBottom()
  }, [activeMessages.length, scrollToBottom])

  // ── Chat management ─────────────────────────────────────────────────────

  const startNewChat = useCallback(() => {
    const chat = createNewChat(selectedModel)
    setChats(prev => [chat, ...prev])
    setActiveChatId(chat.id)
    setMobileSidebarOpen(false)
  }, [selectedModel])

  const deleteChat = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setChats(prev => {
      const next = prev.filter(c => c.id !== id)
      return next
    })
    setActiveChatId(prev => {
      if (prev === id) {
        const next = chats.filter(c => c.id !== id)
        return next[0]?.id ?? null
      }
      return prev
    })
  }, [chats])

  const switchChat = useCallback((id: string) => {
    const chat = chats.find(c => c.id === id)
    if (chat) {
      setActiveChatId(id)
      setSelectedModel(chat.model as ModelId)
    }
    setMobileSidebarOpen(false)
  }, [chats])

  // ── Send message ────────────────────────────────────────────────────────

  const handleSend = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return

    const isImagePrompt = content.trimStart().toLowerCase().startsWith('/image')

    // Ensure we have an active chat
    let currentChatId = activeChatId
    if (!currentChatId) {
      const newChat = createNewChat(selectedModel)
      setChats(prev => [newChat, ...prev])
      setActiveChatId(newChat.id)
      currentChatId = newChat.id
    }

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    }

    // Placeholder for AI response
    const aiMsg: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      model: selectedModel,
      timestamp: Date.now(),
    }

    // Add user message + placeholder
    setChats(prev =>
      prev.map(chat => {
        if (chat.id !== currentChatId) return chat
        const updatedMessages = [...chat.messages, userMsg, aiMsg]
        return {
          ...chat,
          messages: updatedMessages,
          title: chat.messages.length === 0 ? deriveChatTitle(content) : chat.title,
          model: selectedModel,
        }
      })
    )

    setIsLoading(true)

    try {
      if (isImagePrompt) {
        // ── Image generation ──────────────────────────────────────────────
        const prompt = content.replace(/^\/image\s*/i, '').trim()
        const encoded = encodeURIComponent(prompt)
        const imageUrl = `https://image.pollinations.ai/prompt/${encoded}?width=768&height=512&seed=${Math.floor(Math.random() * 9999)}&nologo=true`

        setChats(prev =>
          prev.map(chat => {
            if (chat.id !== currentChatId) return chat
            return {
              ...chat,
              messages: chat.messages.map(m =>
                m.id === aiMsg.id
                  ? { ...m, content: prompt, isImage: true, imageUrl }
                  : m
              ),
            }
          })
        )
      } else {
        // ── Text generation ───────────────────────────────────────────────
        const historyMessages = activeChat?.messages ?? []
        const apiMessages = [
          ...historyMessages.map(m => ({ role: m.role, content: m.content })),
          { role: 'user', content },
        ]

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: apiMessages, model: selectedModel }),
        })

        if (!res.ok) {
          throw new Error(`API error ${res.status}`)
        }

        const data = await res.json()
        const responseText = data.content ?? 'No response received.'

        setChats(prev =>
          prev.map(chat => {
            if (chat.id !== currentChatId) return chat
            return {
              ...chat,
              messages: chat.messages.map(m =>
                m.id === aiMsg.id ? { ...m, content: responseText } : m
              ),
            }
          })
        )
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setChats(prev =>
        prev.map(chat => {
          if (chat.id !== currentChatId) return chat
          return {
            ...chat,
            messages: chat.messages.map(m =>
              m.id === aiMsg.id
                ? { ...m, content: `Failed to get a response: ${errorMessage}`, isError: true }
                : m
            ),
          }
        })
      )
    } finally {
      setIsLoading(false)
    }
  }, [activeChatId, selectedModel, isLoading, activeChat])

  // ── Prompt click ────────────────────────────────────────────────────────

  const handlePromptClick = (prompt: string) => {
    if (!activeChatId) {
      const newChat = createNewChat(selectedModel)
      setChats(prev => [newChat, ...prev])
      setActiveChatId(newChat.id)
    }
    handleSend(prompt)
  }

  if (!mounted) return null

  // ─── Sidebar content ──────────────────────────────────────────────────────

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between p-4 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 rounded-lg bg-cyber-blue/10 border border-cyber-blue/30 flex items-center justify-center glow-blue">
            <Sparkles size={15} className="text-cyber-blue-glow" />
          </div>
          <div>
            <h1
              className="text-sm font-bold tracking-[0.2em] uppercase glow-blue-text"
              style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#e4e4e7' }}
            >
              TALONS
              <span className="text-cyber-blue"> AI</span>
              <span className="cursor-blink text-cyber-blue ml-0.5">_</span>
            </h1>
            <p className="text-[10px] text-zinc-600 font-mono tracking-widest uppercase">
              v2.4 · Midnight Build
            </p>
          </div>
        </div>

        {/* Mobile close */}
        <button
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-all"
        >
          <X size={16} />
        </button>
      </div>

      {/* New chat button */}
      <div className="px-3 pb-3">
        <button
          onClick={startNewChat}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl
                     border border-cyber-blue/20 bg-cyber-blue/5
                     hover:bg-cyber-blue/10 hover:border-cyber-blue/40
                     transition-all duration-200 text-sm text-zinc-300
                     hover:text-white group"
        >
          <Plus size={15} className="text-cyber-blue group-hover:rotate-90 transition-transform duration-300" />
          <span className="font-medium">New conversation</span>
        </button>
      </div>

      {/* Model selector */}
      <div className="px-3 pb-3">
        <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-2 px-1">
          ENGINE
        </p>
        <div className="space-y-1">
          {MODELS.map(model => (
            <button
              key={model.id}
              onClick={() => {
                setSelectedModel(model.id)
                setChats(prev =>
                  prev.map(c =>
                    c.id === activeChatId ? { ...c, model: model.id } : c
                  )
                )
              }}
              className={`
                w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm
                transition-all duration-200 group
                ${selectedModel === model.id
                  ? `border border-zinc-700/80 bg-zinc-900 ${model.color} model-active`
                  : 'border border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                }
              `}
            >
              <span className={selectedModel === model.id ? model.color : 'text-zinc-600 group-hover:text-zinc-400'}>
                {model.icon}
              </span>
              <span className="font-medium">{model.label}</span>
              <span className={`text-xs ml-auto ${selectedModel === model.id ? 'text-zinc-500' : 'text-zinc-700'}`}>
                {model.desc}
              </span>
              {selectedModel === model.id && (
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="mx-3 border-t border-zinc-800/60 mb-3" />

      {/* Chat history */}
      <div className="flex-1 overflow-y-auto px-3 space-y-0.5 min-h-0">
        <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-2 px-1">
          HISTORY
        </p>
        {chats.length === 0 ? (
          <p className="text-xs text-zinc-600 text-center py-6 font-mono">
            No conversations yet
          </p>
        ) : (
          chats.map(chat => (
            <button
              key={chat.id}
              onClick={() => switchChat(chat.id)}
              className={`
                w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left
                transition-all duration-150 group text-xs
                ${activeChatId === chat.id
                  ? 'bg-zinc-900 border border-zinc-800 text-zinc-200'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50 border border-transparent'
                }
              `}
            >
              <MessageSquare size={12} className="flex-shrink-0 opacity-50" />
              <span className="truncate flex-1">{chat.title}</span>
              <button
                onClick={e => deleteChat(chat.id, e)}
                className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:text-red-400 transition-all flex-shrink-0"
              >
                <Trash2 size={11} />
              </button>
            </button>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-zinc-800/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">
              Pollinations API
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 transition-all"
            >
              <Github size={13} />
            </a>
            <button className="p-1.5 rounded-lg text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 transition-all">
              <Settings size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen bg-midnight cyber-grid overflow-hidden">

      {/* ── Desktop sidebar ── */}
      <div
        className={`
          hidden lg:flex flex-col flex-shrink-0 border-r border-zinc-800/60
          glass transition-all duration-300 ease-in-out
          ${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden border-0'}
        `}
      >
        <SidebarContent />
      </div>

      {/* ── Mobile sidebar overlay ── */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 h-full glass border-r border-zinc-800/60 flex flex-col">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* ── Main content ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* ── Header ── */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/60 glass flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Sidebar toggle */}
            <button
              onClick={() => {
                setSidebarOpen(p => !p)
                setMobileSidebarOpen(p => !p)
              }}
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/70 transition-all duration-200"
            >
              {sidebarOpen || mobileSidebarOpen ? <ChevronLeft size={16} /> : <Menu size={16} />}
            </button>

            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-2">
              <Sparkles size={14} className="text-cyber-blue" />
              <span
                className="text-sm font-bold tracking-widest uppercase text-zinc-200"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                TALONS<span className="text-cyber-blue"> AI</span>
              </span>
            </div>

            {/* Active chat title (desktop) */}
            {activeChat && (
              <div className="hidden lg:flex items-center gap-2 text-sm text-zinc-400">
                <ChevronRight size={14} className="text-zinc-700" />
                <span className="truncate max-w-[200px]">{activeChat.title}</span>
              </div>
            )}
          </div>

          {/* Active model badge */}
          <div className="flex items-center gap-2">
            {(() => {
              const m = MODELS.find(x => x.id === selectedModel)
              return m ? (
                <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 text-xs font-mono ${m.color}`}>
                  {m.icon}
                  <span>{m.label}</span>
                </div>
              ) : null
            })()}
          </div>
        </header>

        {/* ── Messages ── */}
        <main className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-3xl mx-auto space-y-6">

            {/* Welcome screen */}
            {activeMessages.length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-8">
                <div className="space-y-3">
                  <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl border border-cyber-blue/30 bg-cyber-blue/5 glow-blue">
                    <Sparkles size={28} className="text-cyber-blue-glow" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-midnight animate-pulse" />
                  </div>
                  <h2
                    className="text-2xl font-bold tracking-wide text-zinc-100"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    TALONS<span className="text-cyber-blue"> AI</span>
                    <span className="cursor-blink text-cyber-blue">_</span>
                  </h2>
                  <p className="text-sm text-zinc-500 max-w-sm">
                    Multi-modal intelligence powered by public LLM endpoints.
                    No API key required.
                  </p>
                </div>

                {/* Quick prompts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
                  {WELCOME_PROMPTS.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => handlePromptClick(p.label)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-left
                                 border border-zinc-800/60 bg-zinc-900/40
                                 hover:border-cyber-blue/30 hover:bg-cyber-blue/5
                                 transition-all duration-200 group text-sm"
                    >
                      <span className="text-lg leading-none">{p.icon}</span>
                      <span className="text-zinc-400 group-hover:text-zinc-200 transition-colors text-xs leading-relaxed">
                        {p.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            {activeMessages.map((msg, i) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isLatest={i === activeMessages.length - 1}
              />
            ))}

            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* ── Input bar ── */}
        <div className="flex-shrink-0 px-4 py-4 border-t border-zinc-800/40 glass">
          <div className="max-w-3xl mx-auto">
            <ChatInput
              onSend={handleSend}
              isLoading={isLoading}
              disabled={false}
            />
          </div>
          <p className="text-center text-[10px] text-zinc-700 font-mono mt-3 tracking-wider">
            TALONS AI · Public endpoints · No data stored server-side
          </p>
        </div>
      </div>
    </div>
  )
}
