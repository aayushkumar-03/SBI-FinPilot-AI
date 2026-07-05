import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { dataService } from '../services/apiService'

const defaultAccounts = [
  { account_id: 'SBI-1001', type: 'Savings', balance: 985000.0, available: 982000.0, currency: 'INR', goal_tag: 'Emergency' },
  { account_id: 'SBI-2002', type: 'Credit', balance: 125000.0, available: 375000.0, currency: 'INR', goal_tag: 'Spend' }
]

const AccountsPage = () => {
  const { token } = useAuth()
  const [accounts, setAccounts] = useState<any[]>(defaultAccounts)

  useEffect(() => {
    if (!token) return

    const loadAccounts = async () => {
      try {
        const data = await dataService.getAccounts(token)
        if (data && data.length > 0) {
          setAccounts(data)
        }
      } catch (error) {
        console.error('Failed to load accounts:', error)
      }
    }
    loadAccounts()
  }, [token])

  return (
    <section className="space-y-6">
      <div className="glass-card rounded-2xl p-8">
        <h2 className="text-2xl font-semibold text-slate-900">Accounts Overview</h2>
        <p className="mt-2 text-sm text-slate-500">Review balances and manage your SBI accounts in one dashboard.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {accounts.map((acc) => (
          <div key={acc.account_id} className="glass-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-slate-900">{acc.type} Account ({acc.account_id})</h3>
            <p className="mt-2 text-sm text-slate-500">{acc.type === 'Credit' ? 'Outstanding' : 'Balance'}</p>
            <p className="mt-4 text-4xl font-semibold text-slate-900">
              ₹ {Number(acc.balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="mt-3 text-sm text-slate-600">
              {acc.type === 'Credit'
                ? `Available limit: ₹ ${Number(acc.available).toLocaleString('en-IN')}. Next due date: 15 Jul 2026. Agent suggests a flexible repayment plan.`
                : `Available balance: ₹ ${Number(acc.available).toLocaleString('en-IN')}. Daily cash management, insurance cover active.`}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default AccountsPage
