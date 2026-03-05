# J.A.R.V.I.S.

**Just A Rather Very Intelligent System**

A virtual assistant inspired by Iron Man's JARVIS, built with TypeScript and powered by [Ollama](https://ollama.com) for fully local, private AI. No cloud APIs, no subscriptions — everything runs on your machine.

![JARVIS](https://img.shields.io/badge/JARVIS-Online-00d4ff?style=for-the-badge)
![Node](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-Local_AI-black?style=for-the-badge)

---

## What Is This?

JARVIS is a local AI assistant you can talk to via a web browser or terminal. It uses Ollama to run an LLM entirely on your computer — your conversations never leave your machine. It comes with an Iron Man-themed UI, voice input/output, system control skills, and a wake word feature so you can just say **"Hey Jarvis"** to start talking.

---

## Features

- **100% Local AI** — Powered by Ollama, no internet needed for chat (runs on your CPU/GPU)
- **Wake Word Detection** — Say "wake up" or "hey Jarvis" to activate hands-free listening
- **Voice Input** — Speak commands using your microphone (Web Speech API, works best in Chrome)
- **Voice Output** — JARVIS speaks back via browser TTS with a British accent
- **System Control** — Open apps, adjust volume, check battery, toggle dark mode, lock screen (macOS)
- **Web Skills** — Search DuckDuckGo, get weather, news headlines, word definitions
- **Utilities** — Date/time, math calculations, jokes
- **Iron Man UI** — Arc reactor-themed web interface with animated HUD design
- **CLI Mode** — Lightweight terminal interface for quick commands

---

## Prerequisites

Before you begin, make sure you have these installed:

| Requirement | Version | How to install |
|---|---|---|
| **Node.js** | 18 or higher | [nodejs.org](https://nodejs.org) or `brew install node` |
| **Ollama** | Latest | [ollama.com/download](https://ollama.com/download) or `brew install ollama` |
| **Git** | Any | [git-scm.com](https://git-scm.com) or `brew install git` |

> **Note:** System control skills (volume, battery, dark mode, etc.) are macOS-specific. Chat and web skills work on any OS.

---

## Setup (Step by Step)

### 1. Clone the repo

```bash
git clone https://github.com/mayank-dev07/jarvis.git
cd jarvis
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start Ollama and download the AI model

```bash
# Start Ollama (keep this running in a separate terminal, or use brew services)
ollama serve

# In another terminal, pull the default model (~2 GB download)
ollama pull llama3.2
```

> **Tip:** To have Ollama start automatically on boot:
> ```bash
> brew services start ollama
> ```

### 4. Run JARVIS

**Web UI (recommended):**
```bash
npm run dev:web
```
Then open **http://localhost:3000** in your browser (Chrome recommended for voice features).

**Terminal CLI:**
```bash
npm run cli
```

---

## How to Use the Wake Word

1. Open the Web UI at http://localhost:3000
2. Click the **👂** button in the bottom bar to enable always-on listening
3. Say **"Hey Jarvis"**, **"Jarvis"**, or **"Wake up"**
4. You'll hear a tone and see a green flash — now speak your command
5. After JARVIS responds, it automatically goes back to listening for the wake word

> **Browser Note:** Chrome will ask for microphone permission the first time. The wake word feature requires Chrome (or any Chromium-based browser) — Firefox and Safari don't support continuous speech recognition.

---

## Available Commands

### System (macOS)

| Say this | What happens |
|---|---|
| "Open Safari" | Opens the app |
| "Volume" | Shows current volume |
| "Set volume to 50" | Sets system volume |
| "Battery" | Shows battery percentage |
| "Uptime" | Shows system uptime |
| "Lock screen" | Locks your Mac |
| "Dark mode" | Toggles dark/light mode |
| "Empty trash" | Empties the trash |

### Web

| Say this | What happens |
|---|---|
| "Weather in London" | Current weather |
| "News" | Top headlines |
| "Search quantum computing" | DuckDuckGo search |
| "Define serendipity" | Word definition |

### Utilities

| Say this | What happens |
|---|---|
| "What time is it" | Current time |
| "What's the date" | Today's date |
| "Calculate 42 * 7" | Evaluates math |
| "Tell me a joke" | Random joke |

### Meta

| Say this | What happens |
|---|---|
| "Reset" | Clears conversation history |
| "Exit" | Quits JARVIS (CLI only) |

You can also just have a natural conversation — anything that doesn't match a skill gets sent to the AI for a freeform response.

---

## Project Structure

```
jarvis/
├── public/
│   └── index.html          # Iron Man-themed Web UI (single file)
├── src/
│   ├── core/
│   │   ├── types.ts        # TypeScript type definitions & config
│   │   └── engine.ts       # Core JARVIS engine (skill matching + AI chat)
│   ├── ai/
│   │   └── ollama.ts       # Ollama client wrapper
│   ├── skills/
│   │   ├── system.ts       # macOS system control skills
│   │   ├── web.ts          # Web search, weather, news, definitions
│   │   ├── utility.ts      # Date, time, calculator, jokes
│   │   └── index.ts        # Skill barrel exports
│   ├── speech/
│   │   └── tts.ts          # Text-to-speech (system `say` command)
│   ├── utils/
│   │   └── logger.ts       # Styled terminal logger
│   ├── cli.ts              # Terminal CLI entry point
│   ├── server.ts           # Express web server + API
│   └── index.ts            # Main entry point
├── package.json
└── tsconfig.json
```

---

## Configuration

You can change the AI model, port, and other settings in `src/core/types.ts`:

```typescript
export const defaultConfig: JarvisConfig = {
  name: "JARVIS",
  ollamaModel: "llama3.2",     // Any Ollama model (try "mistral", "gemma2", etc.)
  ollamaHost: "http://localhost:11434",
  ttsEnabled: true,            // Toggle system TTS (CLI mode)
  webPort: 3000,               // Web UI port
};
```

### Using a Different Model

```bash
# Pull any model from ollama.com/library
ollama pull mistral
ollama pull gemma2
ollama pull llama3.1:70b    # Larger model, needs more RAM
```

Then update `ollamaModel` in the config to match.

---

## Adding Custom Skills

Create a new skill by defining its name, trigger patterns (regex), and handler:

```typescript
import type { Skill } from "./core/types.js";

const mySkill: Skill = {
  name: "my-skill",
  description: "Does something cool",
  patterns: [/\bdo something cool\b/i],
  execute: async (params, query) => {
    // Your logic here
    return "Something cool happened!";
  },
};

// Register in cli.ts or server.ts:
jarvis.registerSkill(mySkill);
```

---

## Scripts Reference

| Script | Command | Description |
|---|---|---|
| `npm run dev:web` | `tsx src/server.ts` | Start Web UI + API server |
| `npm run cli` | `tsx src/cli.ts` | Start terminal CLI |
| `npm run dev` | `tsx src/index.ts` | Start default entry |
| `npm run build` | `tsc` | Compile TypeScript to `dist/` |
| `npm start` | `node dist/index.js` | Run compiled build |

---

## Troubleshooting

| Problem | Solution |
|---|---|
| "Cannot connect to Ollama" | Run `ollama serve` in a separate terminal, or `brew services start ollama` |
| "Model not found" | Run `ollama pull llama3.2` to download the model |
| Voice input not working | Use Chrome — Firefox/Safari don't support the Web Speech API fully |
| Wake word not activating | Make sure you allowed microphone access in Chrome |
| Port 3000 in use | Kill the other process: `lsof -ti:3000 \| xargs kill -9` |
| Slow responses | Try a smaller model like `llama3.2` (3B) instead of larger ones |

---

## License

MIT
