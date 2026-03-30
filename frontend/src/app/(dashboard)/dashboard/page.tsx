'use client'
import { useQuery } from '@tanstack/react-query'
import { analyticsApi, returnsApi } from '@/lib/api'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import io from 'socket.io-client'

function KpiCard({ label, value, sub, color, icon }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="bg-navy-900 border border-white/10 rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ background: color + '22', color }}>{sub}</span>
      </div>
      <div className="text-3xl font-black text-white">{value}</div>
      <div className="text-white/40 text-sm mt-1">{label}</div>
    </motion.div>
  )
}

export default function DashboardPage() {
  const { data: kpis } = useQuery({ queryKey: ['kpis'], queryFn: () => analyticsApi.kpis().then(r => r.data), refetchInterval: 30000 })
  const { data: returns } = useQuery({ queryKey: ['returns-list'], queryFn: () => returnsApi.list({ per_page: 8 }).then(r => r.data) })
  const [liveReturns, setLiveReturns] = useState<any[]>([])

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:5000')
    socket.on('new_return', (data: any) => setLiveReturns(prev => [data, ...prev.slice(0, 4)]))
    return () => { socket.disconnect() }
  }, [])

  const kpiCards = [
    { label: 'Total Returns', value: kpis?.total_returns?.toLocaleString() || '—', sub: 'All Time', color: '#FF6D00', icon: '📦' },
    { label: 'Recovery Value', value: kpis?.total_recovery_value ? `₹${(kpis.total_recovery_value / 1000).toFixed(0)}K` : '—', sub: '+12% MoM', color: '#22c55e', icon: '💰' },
    { label: 'Pending Review', value: kpis?.pending_returns || '—', sub: 'Action needed', color: '#FFB300', icon: '⏳' },
    { label: 'Fraud Flags', value: kpis?.fraud_flags || '—', sub: 'High Risk', color: '#ef4444', icon: '🛡️' },
    { label: 'AI Accuracy', value: '94%', sub: 'This week', color: '#00ACC1', icon: '🧠' },
    { label: 'Processing Rate', value: kpis?.processing_rate ? `${kpis.processing_rate}%` : '—', sub: 'Completed', color: '#a855f7', icon: '⚡' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-bold">Live Operations Dashboard</h2>
          <p className="text-white/40 text-sm mt-0.5">Real-time reverse logistics intelligence</p>
        </div>
        <div className="flex gap-3">
          <Link href="/returns/submit" className="btn-brand text-sm py-2 px-4">+ New Return</Link>
          <Link href="/returns/batch" className="btn-outline text-sm py-2 px-4">Batch Upload</Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpiCards.map((k, i) => <KpiCard key={k.label} {...k} />)}
      </div>

      {/* Live feed + recent returns */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Returns */}
        <div className="lg:col-span-2 bg-navy-900 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Recent Returns</h3>
            <Link href="/returns" className="text-brand-400 text-sm hover:text-brand-300">View all →</Link>
          </div>
          <div className="space-y-2">
            {(returns?.items || []).map((r: any) => (
              <Link key={r.id} href={`/returns/${r.id}`}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-lg flex-shrink-0">
                  {r.category === 'Electronics' ? '📱' : r.category === 'Clothing' ? '👕' : '📦'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{r.product_name}</p>
                  <p className="text-white/40 text-xs">{r.customer_email} · {r.days_since_purchase}d ago</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    r.recommended_action === 'Restock' ? 'bg-green-500/20 text-green-400' :
                    r.recommended_action === 'Refurbish' ? 'bg-teal-500/20 text-teal-400' :
                    r.recommended_action === 'Liquidate' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>{r.recommended_action}</span>
                  <p className={`text-xs mt-1 ${r.fraud_risk === 'High' ? 'text-red-400' : r.fraud_risk === 'Medium' ? 'text-yellow-400' : 'text-white/30'}`}>
                    {r.fraud_risk} risk
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Live Feed */}
        <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <h3 className="text-white font-semibold">Live Activity</h3>
          </div>
          {liveReturns.length === 0 ? (
            <div className="text-white/30 text-sm text-center py-8">
              Waiting for incoming returns...<br />
              <Link href="/returns/submit" className="text-brand-400 text-xs mt-2 block">Submit one now →</Link>
            </div>
          ) : liveReturns.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              className="mb-3 p-3 bg-white/5 rounded-xl border border-white/5">
              <p className="text-white text-xs font-medium">{r.product_name}</p>
              <p className="text-brand-400 text-xs">{r.recommended_action} • {r.priority_level} priority</p>
              <p className="text-white/30 text-xs">NRV: ₹{r.net_recovery_value?.toFixed(0)}</p>
            </motion.div>
          ))}
          {/* Action breakdown */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-white/40 text-xs mb-3 font-semibold">Action Distribution</p>
            {[['Refurbish', 34, '#00ACC1'], ['Restock', 28, '#22c55e'], ['Liquidate', 22, '#FFB300'], ['Scrap', 16, '#ef4444']].map(([l, v, c]) => (
              <div key={l} className="mb-1.5">
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="text-white/50">{l}</span>
                  <span className="font-bold" style={{ color: c as string }}>{v}%</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full">
                  <div className="h-full rounded-full transition-all" style={{ width: `${v}%`, background: c as string }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
