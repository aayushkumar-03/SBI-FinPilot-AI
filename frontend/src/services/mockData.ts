export const dashboardStats = [
  { title: 'Financial Health', value: '87', subtitle: 'Excellent', accent: 'from-emerald-500 to-lime-400' },
  { title: 'Savings', value: '₹ 9.8L', subtitle: 'Available balance', accent: 'from-sky-500 to-indigo-600' },
  { title: 'Monthly Spending', value: '₹ 1.9L', subtitle: 'Planned vs actual', accent: 'from-orange-400 to-rose-500' },
  { title: 'Upcoming EMI', value: '₹ 42,500', subtitle: 'Next due in 5 days', accent: 'from-violet-500 to-fuchsia-500' },
]

export const recentTransactions = [
  { id: 'TXN-001', merchant: 'Amazon India', category: 'Shopping', amount: '₹ 4,320', date: 'Jul 2', status: 'Confirmed' },
  { id: 'TXN-002', merchant: 'SBI Life Pay', category: 'Insurance', amount: '₹ 8,900', date: 'Jul 1', status: 'Scheduled' },
  { id: 'TXN-003', merchant: 'Zomato', category: 'Dining', amount: '₹ 1,240', date: 'Jun 30', status: 'Confirmed' },
  { id: 'TXN-004', merchant: 'IRCTC', category: 'Travel', amount: '₹ 2,560', date: 'Jun 28', status: 'Confirmed' },
]

export const aiPrompts = [
  'Show my next bill due dates',
  'Recommend savings for travel',
  'Check fraud risk for last transaction',
  'Suggest the best loan offer',
]

export const advisorSteps = [
  { id: 1, title: 'Personal Details', description: 'Tell us about income and job profile' },
  { id: 2, title: 'Loan Needs', description: 'Choose amount and tenure' },
  { id: 3, title: 'Cost Summary', description: 'Review your EMI and benefits' },
  { id: 4, title: 'Upload Docs', description: 'Complete application checklist' },
]

export const productRecommendations = [
  { title: 'Home Loan Plus', eligibility: '90% eligible', benefits: ['Lowest interest', 'Flexible prepayment'], reason: 'Based on your savings and credit score' },
  { title: 'Wealth Builder Fund', eligibility: 'Recommended', benefits: ['Tax-efficient', 'Goal planning'], reason: 'Matches your travel and investment goals' },
  { title: 'Smart Credit Card', eligibility: 'Good fit', benefits: ['Cashback rewards', 'EMI conversion'], reason: 'Optimized for your monthly spends' },
]

export const notificationItems = [
  { title: 'Bill payment reminder', badge: 'High', time: '2m ago', detail: 'Electricity bill due in 24 hours.' },
  { title: 'New AI insight', badge: 'Medium', time: '1h ago', detail: 'Suggested reallocating ₹ 15,000 to debt savings.' },
  { title: 'Offer available', badge: 'Low', time: 'Today', detail: 'Pre-approved home loan offer with 7.35% p.a.' },
]

export const spendingCategories = [
  { name: 'Essentials', value: 45, color: '#2563eb' },
  { name: 'Travel', value: 22, color: '#f97316' },
  { name: 'Dining', value: 18, color: '#a855f7' },
  { name: 'Investments', value: 15, color: '#14b8a6' },
]

export const profileData = {
  name: 'Aarav Mehta',
  email: 'aarav.mehta@example.com',
  income: '₹ 24,80,000',
  occupation: 'Senior Product Manager',
  riskProfile: 'Moderate',
  preferences: ['Smart savings alerts', 'Investment recommendations', 'Loan offers'],
  goals: [
    { title: 'Travel Fund', progress: 76 },
    { title: 'Home Downpayment', progress: 52 },
    { title: 'Emergency Reserve', progress: 88 },
  ],
}
