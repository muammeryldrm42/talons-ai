import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TALONS AI — Midnight Intelligence',
  description: 'High-performance multi-modal AI interface powered by public LLM endpoints. No API key required.',
  keywords: ['AI', 'chat', 'GPT-4o', 'Llama 3', 'Mistral', 'image generation', 'free AI'],
  openGraph: {
    title: 'TALONS AI',
    description: 'High-performance multi-modal AI — no API key required.',
    type: 'website',
  },
  themeColor: '#050505',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-midnight text-zinc-300 antialiased noise-overlay">
        <div className="scan-line" aria-hidden="true" />
        {children}
      </body>
    </html>
  )
}
