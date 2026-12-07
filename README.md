<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Nguyễn Hùng Thái Portfolio Portal

Full-stack Vite + React + Express portfolio application with server-side Gemini AI (`/api/tts`, `/api/assistant/*`, `/api/translate-batch`), server media proxies (`/api/media/*`), and Firebase Authentication + Firestore user preferences sync.

## Run Locally

**Prerequisites:** Node.js 20+ (tested on Node 22)

1. Install dependencies:
   `npm install`
2. Configure environment variables in `.env.local` or `.env` (see `.env.example`):
   `GEMINI_API_KEY=your_key_here`
3. Run development server (Express + Vite middleware on port 3000):
   `npm run dev`

## Build & Production Start

1. Build client (`dist/`) and bundle server (`server.js`):
   `npm run build`
2. Start production Node.js server:
   `npm start`

> **Deployment note:** This application requires a Node.js runtime (`npm run build && npm start`) so Express `/api/*` routes (Gemini assistant/translation/TTS and media proxies) execute cleanly.

## Verification Scripts

- TypeScript & Firestore rules lint: `npm run lint`
- Unit & security tests: `npm test`
- Firestore rules validator tests: `npm run test:rules`
