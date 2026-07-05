# SBI FinPilot AI Architecture

## 1. Software Architecture

### Layers

- Presentation: React SPA with Tailwind, Framer Motion, Recharts
- Integration: Axios connector to backend APIs and Firebase Auth
- Domain: Banking flows, transaction orchestration, proactive AI actions
- Data: Firebase Firestore, authenticated session management
- AI: Google Gemini for natural language reasoning, LangGraph for agent orchestration

## 2. Folder Structure

- `frontend/`
  - `src/pages/` — route-driven pages
  - `src/components/` — reusable UI components
  - `src/services/` — API, auth, AI helper abstractions
  - `src/types/` — TypeScript interfaces and domain types

- `backend/`
  - `app/api/` — FastAPI routers
  - `app/core/` — config and middleware
  - `app/db/` — Firestore client and adapters
  - `app/models/` — Pydantic models for domain objects
  - `app/schemas/` — request/response schemas
  - `app/services/` — business logic and AI orchestration
  - `app/agents/` — agent definitions and proactive workflows

## 3. Pages

- Landing
- SignIn
- SignUp
- Dashboard
- Accounts
- Transactions
- Payments
- Insights
- AI Advisor
- Support
- Settings

## 4. Components

- `AppShell`
- `Header`
- `Sidebar`
- `KpiCard`
- `BalanceCard`
- `TransactionTable`
- `ExpenseChart`
- `InsightPanel`
- `ProactiveCard`
- `AgentFeed`
- `QuickActionGrid`
- `AuthForm`
- `ProfileMenu`

## 5. Backend APIs

- `POST /auth/token` — exchange Firebase ID token with backend auth
- `GET /users/me` — user profile and relationship score
- `GET /accounts` — aggregate account balances
- `GET /transactions` — recent transaction history
- `POST /payments` — create payments and transfers
- `GET /insights` — personalized finance insights
- `GET /ai/proactive` — next proactive recommendations
- `POST /ai/message` — conversational AI assistant request
- `GET /notifications` — banking alerts and agent actions

## 6. Database Schema

### users
- `uid`
- `name`
- `email`
- `customerTier`
- `relationshipScore`
- `lastSeen`
- `preferences`
- `riskProfile`

### accounts
- `accountId`
- `uid`
- `type`
- `balance`
- `currency`
- `available`
- `goalTag`
- `lastUpdated`

### transactions
- `transactionId`
- `accountId`
- `uid`
- `postedAt`
- `amount`
- `merchant`
- `category`
- `description`
- `status`

### insights
- `insightId`
- `uid`
- `type`
- `summary`
- `detail`
- `priority`
- `createdAt`

### proactiveActions
- `actionId`
- `uid`
- `title`
- `status`
- `sourceAgent`
- `payload`

### notifications
- `notificationId`
- `uid`
- `title`
- `subtitle`
- `read`
- `timestamp`

## 7. AI Agents

- `Personal Banking Agent`
  - Proactively suggests transfers, bill payments, and savings actions.

- `Financial Wellness Agent`
  - Monitors spending patterns and proposes budgets, goal adjustments, or savings plans.

- `Fraud Sentinel Agent`
  - Detects unusual transactions, payment anomalies, and risk signals.

- `Relationship Growth Agent`
  - Recommends SBI products and timely offers based on customer lifecycle.

## 8. User Flow

1. User lands on the branded SBI FinPilot AI app.
2. User signs in / signs up via Firebase.
3. Dashboard loads accounts, transactions, insights, and proactive AI actions.
4. AI assistant delivers a proactive briefing and highlights urgent alerts.
5. User navigates to payments, insights, or AI advisor for targeted actions.
6. User accepts agent recommendations or triggers conversational workflows.
7. Backend logs engagement and updates Firestore documents.

## 9. Routing

- `/` → Landing
- `/sign-in` → SignIn
- `/sign-up` → SignUp
- `/dashboard` → Dashboard
- `/accounts` → Accounts
- `/transactions` → Transactions
- `/payments` → Payments
- `/insights` → Insights
- `/advisor` → AI Advisor
- `/support` → Support
- `/settings` → Settings

## 10. Production Considerations

- Use Firebase Authentication for user security.
- Protect backend endpoints with token verification.
- Cache AI responses for repeated user queries.
- Use Vercel to host the frontend and Render to host the backend.
- Monitor API latency and Firestore usage.
