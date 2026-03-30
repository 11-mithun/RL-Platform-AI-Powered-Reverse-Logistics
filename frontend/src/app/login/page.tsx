'use client'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

export default function LoginPage() {
  const [email, setEmail] = useState('admin@rlplatform.com')
  const [password, setPassword] = useState('Admin@123456')
  const { setAuth } = useAuthStore()
  const router = useRouter()

  const mutation = useMutation({
    mutationFn: () => authApi.login(email, password),
    onSuccess: (res) => {
      setAuth(res.data.user, res.data.token)
      toast.success(`Welcome back, ${res.data.user.name}!`)
      router.push('/dashboard')
    },
    onError: () => toast.error('Invalid credentials'),
  })

  const fc = "w-full bg-navy-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 outline-none focus:border-brand-400 transition-colors"

  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-4 bg-grid-pattern">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-black text-xl mx-auto mb-4">RL</div>
          <h1 className="text-white text-2xl font-black">Welcome back</h1>
          <p className="text-white/40 text-sm mt-1">Sign in to your RL Platform account</p>
        </div>
        <div className="bg-navy-900 border border-white/10 rounded-2xl p-8 space-y-4">
          <div className="bg-brand-500/10 border border-brand-500/30 rounded-xl p-3 text-xs text-brand-400">
            <strong>Demo credentials:</strong><br />
            Admin: admin@rlplatform.com / Admin@123456<br />
            Customer: demo@customer.com / Demo@123456
          </div>
          <div>
            <label className="text-white/50 text-xs mb-1.5 block">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className={fc} />
          </div>
          <div>
            <label className="text-white/50 text-xs mb-1.5 block">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && mutation.mutate()} className={fc} />
          </div>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
            className="btn-brand w-full flex items-center justify-center gap-2 disabled:opacity-50">
            {mutation.isPending ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
            Sign In
          </button>
          <p className="text-center text-white/40 text-sm">
            No account? <Link href="/register" className="text-brand-400 hover:text-brand-300">Create one free</Link>
          </p>
        </div>
        <p className="text-center text-white/20 text-xs mt-6"><Link href="/" className="hover:text-white/40">← Back to homepage</Link></p>
      </motion.div>
    </div>
  )
}
