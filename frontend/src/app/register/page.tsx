'use client'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { setAuth } = useAuthStore()
  const router = useRouter()

  const mutation = useMutation({
    mutationFn: () => authApi.register(email, name, password),
    onSuccess: (res) => {
      setAuth(res.data.user, res.data.token)
      toast.success('Account created!')
      router.push('/dashboard')
    },
    onError: (err: any) => toast.error(err.response?.data?.error || 'Registration failed'),
  })

  const fc = "w-full bg-navy-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 outline-none focus:border-brand-400 transition-colors"

  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-4 bg-grid-pattern">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-black text-xl mx-auto mb-4">RL</div>
          <h1 className="text-white text-2xl font-black">Create your account</h1>
          <p className="text-white/40 text-sm mt-1">Free forever. No credit card needed.</p>
        </div>
        <div className="bg-navy-900 border border-white/10 rounded-2xl p-8 space-y-4">
          <div>
            <label className="text-white/50 text-xs mb-1.5 block">Full Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className={fc} />
          </div>
          <div>
            <label className="text-white/50 text-xs mb-1.5 block">Work Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" className={fc} />
          </div>
          <div>
            <label className="text-white/50 text-xs mb-1.5 block">Password (8+ chars)</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && mutation.mutate()} placeholder="Min. 8 characters" className={fc} />
          </div>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !name || !email || password.length < 8}
            className="btn-brand w-full disabled:opacity-50">
            {mutation.isPending ? 'Creating...' : 'Create Free Account'}
          </button>
          <p className="text-center text-white/40 text-sm">
            Already have an account? <Link href="/login" className="text-brand-400 hover:text-brand-300">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
