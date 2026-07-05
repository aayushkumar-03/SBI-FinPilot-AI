export interface AccountSummary {
  accountId: string
  type: string
  balance: number
  available: number
  currency: string
  goalTag?: string
}

export interface TransactionRecord {
  transactionId: string
  accountId: string
  amount: number
  merchant: string
  category: string
  description: string
  postedAt: string
  status: string
}

export interface InsightItem {
  insightId: string
  type: string
  summary: string
  detail: string
  priority: 'high' | 'medium' | 'low'
  createdAt: string
}
