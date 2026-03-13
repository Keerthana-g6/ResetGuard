# 🛡️ ResetGuard — Password Reset Flow Hardening Checker

An AI-powered security auditing tool that detects vulnerabilities in password reset mechanisms.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + TailwindCSS |
| Backend | Node.js + Express |
| AI Analysis | Claude API (Anthropic) |
| Agent Framework | LangChain.js |
| Rate Limit Store | Redis |
| Security Scanner | Custom Node.js engine |
| PDF Report | Puppeteer |
| Database | SQLite (scan history) |

## Quick Start

### 1. Install
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment
```bash
cp backend/.env.example backend/.env
# Add your ANTHROPIC_API_KEY
```

### 3. Run
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Frontend: http://localhost:5173
Backend:  http://localhost:4000
