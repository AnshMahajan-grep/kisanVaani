# KisanVaani – Your Voice, Your Market, Your Decision

KisanVaani is a voice-first agricultural market intelligence assistant built for Indian farmers. It lets farmers speak naturally in **Gujarati (`gu-IN`)**, **Hindi (`hi-IN`)**, or **English (`en-IN`)** (including mixed Hinglish/Gujlish phrases) to compare **3 nearby mandis** and calculate **estimated net earnings** after transportation, loading/unloading, market fees, and other expenses.

> **Important Notice (SAMPLE DATA):** All mandi prices, 7-day trends, and weather scenarios in this hackathon prototype are **SAMPLE DATA** for demonstration purposes and are not live APMC market rates.

---

## Core Features

### P0 – Voice-First Mandi Comparison Workflow
- **Multilingual Voice Input & Spoken Responses:** Uses Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) and `SpeechSynthesis` API for Gujarati, Hindi, and English.
- **Multilingual & Mixed-Language NLU:** Extracts crop name (including regional names like *tameta*, *tamatar*, *magfali*, *kanda*, *kapas*), quantity (`kg`, `quintal`, `ton`, `man`), and village/city from natural speech.
- **Spoken Follow-up Questions:** Automatically detects missing details (crop, quantity, or location) and asks a spoken follow-up question in the farmer's selected language.
- **Net Earnings Calculation:**
  - `Gross Revenue = (Quantity in kg / 100) × Modal Price per Quintal`
  - `Net Earnings = Gross Revenue − Transportation − Loading/Unloading − Market Fees − Other Expenses`
- **3-Mandi Comparison & Recommendation:** Highlights the most profitable mandi and explains *why* (for example, when a closer mandi with lower transport expenses beats a distant mandi with a higher modal price).
- **Resilient Fallbacks:** Includes clear microphone permission handling, noisy-environment retry, inline detail correction, and full text-input fallback for browsers without Web Speech support.

### P1 – Additional Selling Decision Tools
- **Sell Now vs Wait:** Illustrative insight using sample 7-day price trends and crop perishability.
- **Minimum Selling Price Calculator:** Computes the minimum ₹/quintal needed to cover expenses and desired profit.
- **Weather Awareness:** Sample weather scenarios showing how rain, humidity, or heat impact transport and selling urgency.

---

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, Lucide Icons
- **Backend API:** Node.js + Express (`server/app.mjs`, `server/groqService.mjs`)
- **AI Layer (Optional):** Groq Chat Completions API (`llama-3.3-70b-versatile`) for natural multilingual explanations & follow-ups, with automatic deterministic fallback
- **Voice:** Browser Web Speech API + SpeechSynthesis API
- **Data & NLU:** Local JSON demonstration dataset (`src/data/mandis.json`) + deterministic multilingual entity extractor (`src/utils/nlu.ts`) + deterministic net-earnings engine (`src/utils/mandiEngine.ts`)
- **Containerization:** Docker Compose (`backend` + `kisanvaani` Nginx frontend)

---

## Quick Start with Docker Compose (Recommended)

KisanVaani works **with or without** a Groq API key. No `.env` file is required.

### Option A: Run without an API key (Deterministic Fallback Mode)
```bash
docker compose up --build
```

### Option B: Run with Groq AI-Powered Conversational Responses
Pass your Groq API key via environment variable (or in an untracked `.env` file based on `.env.example`):
```bash
GROQ_API_KEY=your_groq_api_key_here docker compose up --build
```

Once started, open:
- **http://localhost:3000**

To stop:
```bash
docker compose down
```

---

## Local Development

```bash
# Install dependencies
npm install

# Run unit & backend tests
npm test

# Terminal 1: Start backend API (port 3001)
GROQ_API_KEY=your_groq_api_key_here npm run server

# Terminal 2: Start Vite frontend (port 5173, proxies /api to 3001)
npm run dev

# Build production bundle
npm run build
```

---

## Browser Notes for Voice Recognition

- **Best experience:** Google Chrome or Microsoft Edge (desktop or Android) with microphone permission enabled.
- **Unsupported browsers (e.g., Firefox):** KisanVaani automatically displays a clear fallback notice and provides full text-input and one-tap example support.
