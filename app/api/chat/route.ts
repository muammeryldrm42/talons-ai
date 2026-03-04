import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

// Map UI model names → Pollinations model identifiers
const MODEL_MAP: Record<string, string> = {
  'gpt-4o':   'openai',
  'llama-3':  'llama',
  'mistral':  'mistral',
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export async function POST(req: NextRequest) {
  try {
    const { messages, model = 'gpt-4o' } = await req.json() as {
      messages: ChatMessage[]
      model: string
    }

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'messages array is required' }, { status: 400 })
    }

    const pollinationsModel = MODEL_MAP[model] ?? 'openai'

    // System prompt for Talons AI personality
    const systemMessage: ChatMessage = {
      role: 'system',
      content: `You are TALONS AI — a sharp, intelligent assistant with a precise and confident tone. 
You excel at coding, analysis, creative tasks, and complex reasoning. 
Format code with triple backticks and the language name. 
Keep responses clear and well-structured. Be direct but thorough.`,
    }

    const allMessages = [systemMessage, ...messages]

    const response = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        messages: allMessages,
        model: pollinationsModel,
        seed: Math.floor(Math.random() * 9999),
        jsonMode: false,
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Pollinations error:', response.status, errText)
      return NextResponse.json(
        { error: `Upstream error: ${response.status}` },
        { status: 502 }
      )
    }

    const text = await response.text()

    return NextResponse.json({ content: text })
  } catch (err) {
    console.error('Chat route error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
