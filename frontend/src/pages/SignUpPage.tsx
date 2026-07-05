import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const SignUpPage = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { register } = useAuth()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      setError('')
      await register(name, email, password)
      navigate('/dashboard')
    } catch {
      setError('Unable to create account. Please try again.')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-slate-900">Create your account</h2>
          <p className="mt-3 text-sm text-slate-500">Join SBI FinPilot AI and start receiving proactive banking guidance.</p>
        </div>

        {error && <p className="rounded-3xl bg-rose-100 px-4 py-3 text-sm text-rose-700">{error}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-700">Full name</label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              type="text"
              placeholder="Aarav Mehta"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              placeholder="name@example.com"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              placeholder="Create a password"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-sbiBlue focus:ring-2 focus:ring-sbiBlue/10"
            />
          </div>
          <button type="submit" className="w-full rounded-3xl bg-sbiBlue px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
            Create account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/sign-in" className="font-semibold text-sbiBlue hover:text-slate-800">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default SignUpPage
