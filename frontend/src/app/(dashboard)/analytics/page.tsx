'use client'
import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/lib/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { motion } from 'framer-motion'

const COLORS = ['#FF6D00','#00ACC1','#22c55e','#FFB300','#a855f7','#ef4444']

export default function AnalyticsPage() {
  const { data: daily } = useQuery({ queryKey: ['daily'], queryFn: () => analyticsApi.daily(30).then(r => r.data) })
  const { data: heatmap } = useQuery({ queryKey: ['heatmap'], queryFn: () => analyticsApi.heatmap().then(r => r.data) })
  const { data: benchmarks } = useQuery({ queryKey: ['benchmarks'], queryFn: () => analyticsApi.benchmarks().then(r => r.data) })

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Daily Returns Chart */}
        <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4">Returns Volume — Last 30 Days</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={daily || []}>
              <XAxis dataKey="date" tick={{ fill: '#ffffff30', fontSize: 10 }} tickFormatter={d => d?.slice(5)} />
              <YAxis tick={{ fill: '#ffffff30', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0D1B2A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }} />
              <Bar dataKey="count" fill="#FF6D00" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* City Heatmap */}
        <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4">Return Origins by City</h3>
          <div className="space-y-2">
            {(heatmap || []).sort((a: any, b: any) => b.count - a.count).slice(0, 8).map((city: any) => {
              const max = Math.max(...(heatmap || []).map((c: any) => c.count))
              return (
                <div key={city.city} className="flex items-center gap-3">
                  <span className="text-white/50 text-sm w-24">{city.city}</span>
                  <div className="flex-1 h-6 bg-white/5 rounded-lg overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(city.count / max) * 100}%` }}
                      className="h-full rounded-lg" style={{ background: `rgba(255,109,0,${0.3 + (city.count / max) * 0.7})` }} />
                  </div>
                  <span className="text-white font-mono text-sm w-8 text-right">{city.count}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Benchmarks */}
      {benchmarks && (
        <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4">Industry Benchmarks vs Your Platform</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Recovery Rate', our: benchmarks.our.avg_recovery_percent, industry: benchmarks.industry.avg_return_rate, unit: '%' },
              { label: 'Processing Time', our: benchmarks.our.avg_processing_time_days, industry: benchmarks.industry.avg_processing_time_days, unit: 'd', lower: true },
              { label: 'Fraud Rate', our: benchmarks.our.fraud_rate_percent, industry: benchmarks.industry.fraud_rate_percent, unit: '%', lower: true },
              { label: 'Restock Rate', our: benchmarks.our.restock_rate, industry: benchmarks.industry.restock_rate, unit: '%' },
            ].map(m => {
              const better = m.lower ? m.our < m.industry : m.our > m.industry
              return (
                <div key={m.label} className="bg-white/5 rounded-xl p-4">
                  <p className="text-white/40 text-xs mb-2">{m.label}</p>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-2xl font-black ${better ? 'text-green-400' : 'text-red-400'}`}>{m.our}{m.unit}</span>
                    <span className="text-white/20 text-xs">vs {m.industry}{m.unit}</span>
                  </div>
                  <span className={`text-xs font-semibold ${better ? 'text-green-400' : 'text-yellow-400'}`}>{better ? '✓ Better' : '⚠ Behind'}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
