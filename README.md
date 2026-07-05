# SBI FinPilot AI

Agentic Personal Banking Relationship Manager

## Overview

SBI FinPilot AI is a modern digital banking platform built for SBI Hackathon GFF 2026. It demonstrates a production-grade banking experience with proactive, agentic AI that guides customers through savings, payments, fraud detection, and financial wellness.

## Architecture

- Frontend: React + Vite + TailwindCSS + React Router + Framer Motion + Recharts
- Backend: FastAPI + Python
- Data: Firebase Firestore + Firebase Authentication
- AI: Google Gemini + LangGraph orchestration + custom proactive banking agents
- Deployment: Vercel for frontend, Render for backend

## Folder structure

- `frontend/` — React application, pages, components, styles
- `backend/` — FastAPI application, API routers, database clients, AI services
- `docs/` — architecture, user flows, and design

## Getting started

1. Copy `.env.example` into `.env` and configure Firebase and Gemini credentials.
2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```
3. Install backend dependencies:
   ```bash
   cd backend
   python -m pip install -r requirements.txt
   ```
4. Run frontend and backend in parallel:
   ```bash
   cd frontend
   npm run dev
   ```
   and
   ```bash
   cd backend
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

## Deployment

- Frontend: Vercel deploys `frontend/` with environment variables from Firebase and API URL.
- Backend: Render deploys `backend/` with `uvicorn app.main:app --host 0.0.0.0 --port 8000`.

## Design highlights

- Proactive AI insights delivered as `AI Assistant`, `Financial Wellness`, and `Fraud Sentinel` agents.
- Transaction analytics, account summaries, and payment orchestration.
- Secure Firebase authentication with custom backend verification.

## Contact

Built for SBI Hackathon GFF 2026. Use this repo as the foundation for an enterprise-grade banking platform.
