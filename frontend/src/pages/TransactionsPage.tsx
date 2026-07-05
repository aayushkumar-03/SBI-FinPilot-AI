import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { transactionService } from '../services/apiService'

const defaultTransactions = [
  { transaction_id: 'TXN-001', merchant: 'Amazon India', category: 'Shopping', amount: 4320.0, posted_at: '2026-07-02', status: 'Confirmed' },
  { transaction_id: 'TXN-002', merchant: 'SBI Life Pay', category: 'Insurance', amount: 8900.0, posted_at: '2026-07-01', status: 'Scheduled' },
  { transaction_id: 'TXN-003', merchant: 'Zomato', category: 'Dining', amount: 1240.0, posted_at: '2026-06-30', status: 'Confirmed' },
  { transaction_id: 'TXN-004', merchant: 'IRCTC', category: 'Travel', amount: 2560.0, posted_at: '2026-06-28', status: 'Confirmed' }
]

const TransactionsPage = () => {
  const { token } = useAuth()
  const [transactions, setTransactions] = useState<any[]>(defaultTransactions)

  useEffect(() => {
    if (!token) return

    const loadTransactions = async () => {
      try {
        const data = await transactionService.getTransactions(token)
        if (data && data.length > 0) {
          setTransactions(data)
        }
      } catch (error) {
        console.error('Failed to load transactions:', error)
      }
    }
    loadTransactions()
  }, [token])

  return (
    <section className="space-y-6">
      <div className="glass-card rounded-2xl p-8">
        <h2 className="text-2xl font-semibold text-slate-900">Recent Transactions</h2>
        <p className="mt-2 text-sm text-slate-500">Track your spending and identify opportunities for savings.</p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-transparent">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-6 py-4 font-medium">Transaction</th>
              <th className="px-6 py-4 font-medium">Category</th>
              <th className="px-6 py-4 font-medium">Amount</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {transactions.map((txn) => (
              <tr key={txn.transaction_id || txn.id} className="border-b border-slate-100">
                <td className="px-6 py-4 font-medium text-slate-900">{txn.merchant}</td>
                <td className="px-6 py-4 text-slate-600">{txn.category}</td>
                <td className="px-6 py-4 text-slate-900">
                  ₹ {Number(txn.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-slate-500">{txn.posted_at || txn.date}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    txn.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {txn.status || 'Confirmed'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default TransactionsPage
