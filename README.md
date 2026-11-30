# 🌾 KisanVaani — Your Voice, Your Market, Your Decision

<div align="center">

![KisanVaani Banner](https://img.shields.io/badge/KisanVaani-Voice%20Powered%20Mandi%20Intelligence-16a34a?style=for-the-badge&logo=leaf&logoColor=white)

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38BDF8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)](https://vite.dev)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker)](https://docker.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**A voice-first agricultural market intelligence app built for Indian farmers.**  
Speak naturally in Hindi, Gujarati, or English → get spoken mandi recommendations & net earnings.

[✨ Features](#-features) • [🏗️ Architecture](#️-architecture) • [🚀 Quick Start](#-quick-start) • [📸 Screenshots](#-screenshots--demo) • [🗺️ Roadmap](#️-future-roadmap)

</div>

---

> **⚠️ SAMPLE DATA NOTICE:** All mandi prices, 7-day trends, and weather scenarios in this prototype are **sample data for demonstration only** — not live APMC rates.

---

## ✨ Features

### 🎙️ Voice-First Mandi Comparison (Core)

| Feature | Description |
|---|---|
| **Multilingual Voice Input** | Speak in Gujarati (`gu-IN`), Hindi (`hi-IN`), or English (`en-IN`) using the browser's Web Speech API |
| **Mixed-Language NLU** | Understands Hinglish & Gujlish blends: *"500 kilo tamatar Bangalore mein"*, *"magfali Rajkot"* |
| **Groq AI Conversational Layer (Optional)** | Explains deterministic mandi results and answers follow-ups naturally using Groq (`openai/gpt-oss-20b`), with automatic fallback |
| **Smart Follow-ups** | Detects missing crop/quantity/location and asks targeted spoken questions |
| **3-Mandi Net Earnings Comparison** | Calculates: `Gross Revenue − Transport − Loading − Market Fees − Other Expenses` |
| **Best Mandi Recommendation** | Highlights the most profitable mandi and explains *why* (e.g., closer mandi beats higher-price-but-distant market) |
| **Text Input Fallback** | Full keyboard support for browsers without Web Speech API (e.g., Firefox) |
| **Inline Detail Correction** | Edit crop/quantity/location without starting over |

### 📊 Smart Crop Market Dashboard (New!)

| Feature | Description |
|---|---|
| **Price Trend Charts** | Interactive 7-day price sparklines for 12 major crops with area fill |
| **Smart Sell Insight** | AI-style recommendation combining perishability + trend direction |
| **Profit Potential Meter** | Visual bar showing relative earnings potential per crop |
| **Perishability Clock** | Shelf-life visualizer showing urgency to sell |
| **Top Crops by Value** | Ranked crop selector with live trend badges |
| **Min/Max/Modal Breakdown** | Detailed price bands with day-by-day data points |

### 🛠️ Selling Decision Toolkit

| Tool | Description |
|---|---|
| **Sell Now vs Wait** | Perishability + 7-day trend analysis with intelligent advice |
| **Minimum Selling Price Calculator** | Computes breakeven + desired profit; gap alert if market rate is insufficient |
| **Weather Awareness Panel** | Sample weather scenarios (rain, heatwave, sunny) with harvest impact advisories |

### 🌐 Multilingual & Accessible

- Full UI in **English, Hindi, and Gujarati** — including labels, follow-ups, voice synthesis, and all tool descriptions
- Responsive design for **mobile, tablet, and desktop**
- ARIA labels, keyboard navigation, and high-contrast colors

---

## 🏗️ Architecture

```
kisanVaani/
├── server/
│   ├── app.mjs                        # Express API (/api/health, /api/chat)
│   ├── groqService.mjs                # Groq LLM integration + deterministic fallback
│   ├── index.mjs                      # Backend server entrypoint
│   └── groqService.test.ts            # Backend & fallback tests
├── src/
│   ├── App.tsx                        # Root app with tab navigation (Voice | Dashboard)
│   ├── components/
│   │   ├── CropDashboard.tsx          # Smart crop market dashboard
│   │   ├── MandiComparisonSection.tsx # Recommended mandi hero card + 3-mandi grid
│   │   └── DecisionToolsSection.tsx   # Sell timing, MSP calculator, weather panel
│   ├── hooks/
│   │   └── useVoiceAssistant.ts       # Web Speech API + SpeechSynthesis hook
│   ├── utils/
│   │   ├── aiClient.ts                # Frontend /api/chat client & follow-up fallbacks
│   │   ├── mandiEngine.ts             # Net earnings calculator & hub matching
│   │   ├── nlu.ts                     # Multilingual entity extractor (NLU)
│   │   └── mandiEngine.test.ts        # Unit tests
│   ├── data/
│   │   └── mandis.json                # Sample dataset: 12 crops × 5 regional hubs
│   ├── i18n/
│   │   └── translations.ts            # UI strings in EN / HI / GU
│   ├── types/
│   │   └── kisanvaani.ts              # TypeScript types
│   └── index.css                      # Tailwind + custom animations
├── Dockerfile                         # Frontend Nginx multi-stage build
├── Dockerfile.backend                 # Backend Node.js Express image
├── nginx.conf                         # Production Nginx + /api proxy config
└── docker-compose.yml                 # One-command startup (with or without GROQ_API_KEY)
```

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended — no Node.js needed)

KisanVaani works **with or without** a Groq API key. No `.env` file is required.

### Option A: Run without an API key (Deterministic Fallback Mode)
```bash
git clone https://github.com/Jenil1905/kisanVaani.git
cd kisanVaani
docker compose up --build
```

### Option B: Run with Groq AI-Powered Conversational Responses
Pass your Groq API key via environment variable (or in an untracked `.env` file based on `.env.example`):
```bash
GROQ_API_KEY=your_groq_api_key_here docker compose up --build
```

Once started, open **http://localhost:3000** in Chrome or Edge for the best voice experience.

```bash
# Stop
docker compose down
```

### Option 2: Local Development

**Prerequisites:** Node.js 18+

```bash
git clone https://github.com/Jenil1905/kisanVaani.git
cd kisanVaani

# Install dependencies
npm install

# Run unit & backend tests
npm test

# Terminal 1: Start backend API (port 3001)
GROQ_API_KEY=your_groq_api_key_here npm run server

# Terminal 2: Start Vite frontend (port 5173, proxies /api to 3001)
npm run dev

# Build for production
npm run build
npm run preview
```

### Environment

No `.env` file or API keys are required. Everything runs locally in the browser.

---

## 🌐 Browser Compatibility

| Browser | Voice Input | Voice Output | Text Input |
|---|:---:|:---:|:---:|
| Chrome (desktop & Android) | ✅ Full | ✅ Full | ✅ |
| Edge (desktop) | ✅ Full | ✅ Full | ✅ |
| Safari (iOS 17+) | ⚠️ Partial | ✅ Full | ✅ |
| Firefox | ❌ (no Web Speech) | ⚠️ Partial | ✅ Fallback |

> KisanVaani shows a friendly notice when voice isn't supported, with full text-input mode.

---

## 📸 Screenshots / Demo

### Voice Assistant — Mandi Comparison
The core workflow: speak your crop, quantity and location → get spoken recommendation of the best mandi with net earnings after all expenses.

### Smart Crop Market Dashboard
Browse price trends for 12 major crops — tomatoes, wheat, cotton, groundnut, mango and more — with 7-day sparklines, smart sell insights, and perishability urgency indicators.

### Minimum Selling Price Calculator
Enter your desired profit → instantly see the minimum ₹/quintal you need. Alert if the best mandi rate doesn't cover your target.

### Weather Awareness
Sample weather scenarios (sunny, light rain, heatwave) with tailored advisories on transport risk and harvest urgency.

---

## 🧪 Running Tests

```bash
npm test
```

Tests cover:
- NLU entity extraction (crop, quantity, location) across EN/HI/GU/mixed
- Mandi net earnings calculation
- Hub fallback matching for unrecognized locations

---

## 🌱 Supported Crops

| Crop | EN | HI | GU |
|------|----|----|-----|
| Tomatoes | Tomatoes | टमाटर | ટમેટા |
| Onions | Onions | प्याज | ડુંગળી |
| Potatoes | Potatoes | आलू | બટાકા |
| Wheat | Wheat | गेहूं | ઘઉં |
| Cotton | Cotton | कपास | કપાસ |
| Groundnut | Groundnut | मूंगफली | મગફળી |
| Rice | Rice | चावल | ચોખા |
| Soybean | Soybean | सोयाबीन | સોयاबीन |
| Maize | Maize | मक्का | મકাઈ |
| Mustard | Mustard | सरसों | સraso |
| Chilli | Chilli | मिर्च | મرchun |
| Mango | Mango | आम | કેरी |

---

## 🗺️ Future Roadmap

### Near-Term
- [ ] **Live APMC Data Integration** — Connect to Agmarknet / data.gov.in APIs for real-time mandi prices
- [ ] **GPS-Based Location Detection** — Auto-detect farmer's location instead of typing city name
- [ ] **WhatsApp Bot** — Send mandi comparison via WhatsApp message for feature phones
- [ ] **Offline Mode** — Service worker for use in low-connectivity rural areas

### Medium-Term
- [ ] **More Languages** — Marathi, Punjabi, Telugu, Kannada, Tamil
- [ ] **Historical Price Charts** — 30-day and 90-day price history
- [ ] **Crop-Season Calendar** — Optimal sowing and harvesting windows
- [ ] **Government Scheme Alerts** — MSP announcements, PM-KISAN, subsidy information

### Long-Term
- [ ] **AI Price Prediction** — ML-based short-term price forecasting
- [ ] **Farmer Community** — Peer-to-peer price sharing and tips
- [ ] **Logistics Matching** — Connect farmers with transporters for better rates
- [ ] **FPO Dashboard** — Aggregate data view for Farmer Producer Organizations

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **UI Framework** | React 19 + TypeScript 5.7 |
| **Build Tool** | Vite 6 |
| **Styling** | Tailwind CSS 4 + custom CSS animations |
| **Icons** | Lucide React |
| **Voice Input** | Web Speech API (`SpeechRecognition / webkitSpeechRecognition`) |
| **Voice Output** | Web Speech Synthesis API (`SpeechSynthesisUtterance`) |
| **NLU** | Custom deterministic entity extractor (no external API) |
| **Data** | Local JSON dataset — 12 crops × 5 regional hubs |
| **Testing** | Vitest |
| **Containerization** | Docker + Nginx |
| **Deployment** | Static SPA — deployable to Vercel, Netlify, GitHub Pages, or any CDN |

---

## 🤝 Contributing

Pull requests are welcome! Please open an issue first to discuss major changes.

```bash
# Fork the repo
git checkout -b feature/your-feature
npm test  # make sure tests pass
git commit -m "feat: your feature description"
git push origin feature/your-feature
# Open a PR
```

---

## 👥 Authors & Contributors

- **[Jenil1905](https://github.com/Jenil1905)** — Core Architecture, Groq AI Integration & Backend
- **[AnshMahajan-grep](https://github.com/AnshMahajan-grep)** — Smart Crop Market Dashboard & Premium UI Redesign

---

## 📄 License

MIT © KisanVaani Contributors

---

<div align="center">

**Built with ❤️ for the 700 million farmers of India**

*"Every rupee saved on transport is a rupee earned by the farmer."*

</div>
