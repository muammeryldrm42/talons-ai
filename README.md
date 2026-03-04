# 🦅 TALONS AI

**High-performance, multi-modal AI Chat Interface** — zero API keys required.

Built with Next.js 14, Tailwind CSS, Framer Motion, and public LLM endpoints via [Pollinations.ai](https://pollinations.ai).

---

## ✨ Features

- 🤖 **Multi-model support**: GPT-4o, Llama 3, Mistral
- 🎨 **Image generation**: Type `/image [description]` to generate AI art
- 💾 **Persistent history**: Chat history saved in `localStorage`
- 📱 **Responsive design**: Collapsible sidebar on mobile
- 🌙 **Midnight Cyber theme**: Deep black glassmorphism UI with electric blue accents
- 🔒 **No API keys**: All powered by public Pollinations endpoints
- ⚡ **Edge runtime**: Optimized for Vercel Edge Network

---

## 🚀 Deploy to Vercel in 3 Steps

### Step 1 — Push to GitHub

```bash
# Clone or download this project, then:
git init
git add .
git commit -m "🦅 Initial TALONS AI commit"
gh repo create talons-ai --public --push
# or manually create a repo at github.com and push
```

### Step 2 — Import to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Select your `talons-ai` GitHub repo
4. Click **Deploy** — no environment variables needed!

### Step 3 — Go Live

That's it! Vercel will automatically:
- Detect Next.js 14 App Router
- Build and deploy to the Edge Network
- Provide a live URL (e.g. `talons-ai.vercel.app`)

Future pushes to `main` will trigger automatic redeployments.

---

## 🛠 Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Open http://localhost:3000
```

---

## 📁 Project Structure

```
talons-ai/
├── app/
│   ├── layout.tsx          # Root layout, metadata, Google Fonts
│   ├── page.tsx            # Main chat UI with sidebar
│   ├── globals.css         # Midnight Cyber theme + animations
│   └── api/
│       └── chat/
│           └── route.ts    # Pollinations proxy (Edge runtime)
├── components/
│   ├── ChatInput.tsx       # Glassmorphism input bar
│   └── MessageBubble.tsx   # User/AI message components
├── tailwind.config.js      # Custom theme tokens
├── next.config.js          # Image remote patterns
└── README.md
```

---

## 🎨 UI Commands

| Command | Action |
|---|---|
| `/image [prompt]` | Generate an AI image via Pollinations |
| `Enter` | Send message |
| `Shift + Enter` | New line in message |

---

## ⚙️ Switching Models

Click any model in the left sidebar:
- **GPT-4o** — OpenAI's flagship model
- **Llama 3** — Meta's open-source model
- **Mistral** — Fast and efficient European model

---

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Icons | Lucide React |
| LLM Backend | Pollinations.ai (public) |
| Image Gen | Pollinations Image API |
| Deployment | Vercel Edge Network |
| Storage | Browser localStorage |

---

## 📝 License

MIT — free to use, modify, and deploy.

---

<p align="center">
  Built with ⚡ and deployed at the edge
</p>
