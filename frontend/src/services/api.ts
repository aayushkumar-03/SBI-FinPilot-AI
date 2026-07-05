import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
})

export const fetchAccounts = async () => {
  const response = await api.get('/accounts')
  return response.data
}

export const fetchTransactions = async () => {
  const response = await api.get('/transactions')
  return response.data
}

export const fetchInsights = async () => {
  const response = await api.get('/insights')
  return response.data
}

export const fetchProactive = async () => {
  const response = await api.get('/ai/proactive')
  return response.data
}

export const createPayment = async (payload: Record<string, unknown>) => {
  const response = await api.post('/payments', payload)
  return response.data
}

export default api
