import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { transactionService, dataService } from '../services/apiService'

const PaymentsPage = () => {
  const { token } = useAuth()
  const [payee, setPayee] = useState('')
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState('')
  const [note, setNote] = useState('')
  const [accounts, setAccounts] = useState<any[]>([])
  const [statusMessage, setStatusMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!token) return

    const loadAccounts = async () => {
      try {
        const data = await dataService.getAccounts(token)
        setAccounts(data)
        if (data && data.length > 0) {
          setAccountId(data[0].account_id)
        }
      } catch (error) {
        console.error('Failed to load accounts for payment:', error)
      }
    }
    loadAccounts()
  }, [token])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!payee || !amount || !accountId || !token) {
      setIsSuccess(false)
      setStatusMessage('Please fill out all required fields.')
      return
    }

    setIsLoading(true)
    setStatusMessage('')

    try {
      const payload = {
        payee,
        amount: parseFloat(amount),
        account_id: accountId,
        note: note || undefined
      }
      const response = await transactionService.createPayment(token, payload)
      setIsSuccess(true)
      setStatusMessage(response.detail || 'Payment processed successfully!')
      setPayee('')
      setAmount('')
      setNote('')
    } catch (error: any) {
      console.error('Payment failed:', error)
      setIsSuccess(false)
      setStatusMessage(error.message || 'Payment execution failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="space-y-6">
      <div className="glass-card rounded-2xl p-8">
        <h2 className="text-2xl font-semibold text-slate-900">Payments and Transfers</h2>
        <p className="mt-2 text-sm text-slate-500">Initiate bills, transfers, and recurring payments with intelligence from FinPilot.</p>
      </div>

      {statusMessage && (
        <div className={`rounded-3xl px-6 py-4 text-sm font-medium ${
          isSuccess ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'
        }`}>
          {statusMessage}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Auto-pay suggestion</h3>
            <p className="mt-3 text-sm text-slate-600">Set up the utility bill payment suggested by the AI to avoid late fees and keep your relationship score high.</p>
          </div>
          <button 
            onClick={() => {
              setPayee('Electricity Board')
              setAmount('4500')
              setNote('Utility Auto-pay Setup')
            }}
            className="mt-6 w-full rounded-3xl bg-sbiBlue px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            Review payment plan
          </button>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-slate-900">Quick transfer</h3>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Source Account</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10"
              >
                {accounts.length > 0 ? (
                  accounts.map((acc) => (
                    <option key={acc.account_id} value={acc.account_id}>
                      {acc.type} Account ({acc.account_id}) - Bal: ₹{Number(acc.balance).toLocaleString()}
                    </option>
                  ))
                ) : (
                  <option value="">No Accounts Available</option>
                )}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Payee name</label>
              <input
                value={payee}
                onChange={(e) => setPayee(e.target.value)}
                type="text"
                placeholder="Beneficiary Name"
                required
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Amount (INR)</label>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                placeholder="10000"
                required
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Note (Optional)</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                type="text"
                placeholder="Payment description"
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-3xl bg-sbiGold px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-yellow-400 disabled:opacity-50 transition"
            >
              {isLoading ? 'Processing...' : 'Transfer now'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default PaymentsPage
