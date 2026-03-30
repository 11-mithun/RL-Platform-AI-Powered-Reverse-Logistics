'use client'
import { useQuery } from '@tanstack/react-query'
import { returnsApi } from '@/lib/api'
import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

const ACTION_COLORS: Record<string, string> = {
  'Restock': 'text-green-400 bg-green-500/10',
  'Repack and Discount': 'text-teal-400 bg-teal-500/10',
  'Refurbish': 'text-blue-400 bg-blue-500/10',
  'Liquidate': 'text-yellow-400 bg-yellow-500/10',
  'Scrap / E-Waste': 'text-red-400 bg-red-500/10',
}
const FRAUD_COLORS: Record<string, string> = { High: 'text-red-400', Medium: 'text-yellow-400', Low: 'text-green-400' }

export default function ReturnsPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['returns', page, status, q],
    queryFn: () => returnsApi.list({ page, per_page: 15, status, q }).then(r => r.data),
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3 items-center">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search product, email, order ID..."
          className="flex-1 min-w-48 bg-navy-900 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/30 outline-none focus:border-brand-400 transition-colors" />
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="bg-navy-900 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-brand-400">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="escalated">Escalated</option>
        </select>
        <Link href="/returns/submit" className="btn-brand text-sm py-2.5 px-5">+ New Return</Link>
      </div>

      <div className="bg-navy-900 border border-white/10 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-7 gap-4 px-5 py-3 border-b border-white/10 text-white/40 text-xs font-semibold uppercase tracking-wider">
          <span className="col-span-2">Product</span>
          <span>Category</span>
          <span>Action</span>
          <span>Fraud</span>
          <span>NRV</span>
          <span>Status</span>
        </div>
        {isLoading ? (
          <div className="py-16 text-center text-white/30">Loading returns...</div>
        ) : (data?.items || []).map((r: any, i: number) => (
          <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
            <Link href={`/returns/${r.id}`}
              className="grid grid-cols-7 gap-4 px-5 py-4 border-b border-white/5 hover:bg-white/5 transition-colors items-center">
              <div className="col-span-2">
                <p className="text-white text-sm font-medium truncate">{r.product_name}</p>
                <p className="text-white/30 text-xs truncate">{r.order_id} · {r.days_since_purchase}d</p>
              </div>
              <span className="text-white/60 text-xs">{r.category}</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block ${ACTION_COLORS[r.recommended_action] || 'text-white/50'}`}>
                {r.recommended_action}
              </span>
              <span className={`text-xs font-semibold ${FRAUD_COLORS[r.fraud_risk] || 'text-white/50'}`}>{r.fraud_risk}</span>
              <span className="text-white text-sm font-mono">₹{r.net_recovery_value?.toFixed(0) || '—'}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold inline-block ${
                r.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                r.status === 'escalated' ? 'bg-red-500/20 text-red-400' :
                r.status === 'processing' ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 text-white/50'
              }`}>{r.status}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Pagination */}
      {data && data.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-white/40 text-sm">{data.total} total returns</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="btn-outline text-sm py-1.5 px-3 disabled:opacity-30">← Prev</button>
            <span className="text-white/60 text-sm flex items-center px-2">Page {page} of {data.pages}</span>
            <button onClick={() => setPage(p => Math.min(data.pages, p + 1))} disabled={page === data.pages}
              className="btn-outline text-sm py-1.5 px-3 disabled:opacity-30">Next →</button>
          </div>
        </div>
      )}
    </div>
  )
}
