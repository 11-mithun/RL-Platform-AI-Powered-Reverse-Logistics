'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { returnsApi } from '@/lib/api'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import Link from 'next/link'

const ACTION_COLORS: Record<string,string> = {
  'Restock':'#22c55e','Repack and Discount':'#00ACC1',
  'Refurbish':'#3b82f6','Liquidate':'#FFB300','Scrap / E-Waste':'#ef4444',
}

export default function ReturnDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const qc = useQueryClient()

  const { data: r, isLoading } = useQuery({
    queryKey: ['return', id],
    queryFn: () => returnsApi.get(id as string).then(res => res.data),
  })

  const updateMut = useMutation({
    mutationFn: (data: any) => returnsApi.update(id as string, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['return', id] }); toast.success('Updated!') },
    onError: () => toast.error('Update failed'),
  })

  if (isLoading) return <div className="text-white/40 text-center py-20">Loading return details...</div>
  if (!r) return <div className="text-red-400 text-center py-20">Return not found</div>

  const actionColor = ACTION_COLORS[r.recommended_action] || '#fff'

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => router.back()} className="text-white/40 hover:text-white text-sm transition-colors">← Back</button>
        <span className="text-white/20">/</span>
        <span className="text-white/60 text-sm font-mono">{r.order_id || r.id?.slice(0,8)}</span>
      </div>

      {/* Header */}
      <div className="bg-navy-900 border border-white/10 rounded-2xl p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-white text-xl font-bold">{r.product_name}</h2>
            <p className="text-white/40 text-sm mt-1">{r.category} · {r.customer_email} · {r.days_since_purchase} days since purchase</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black" style={{ color: actionColor }}>{r.recommended_action}</div>
            <div className="text-white/40 text-xs mt-1">{r.routing_destination}</div>
          </div>
        </div>
        <div className="mt-4 p-3 bg-navy-950 rounded-xl border border-white/5">
          <p className="text-white/40 text-xs mb-1 font-semibold uppercase tracking-wider">Return Reason</p>
          <p className="text-white/80 text-sm">{r.return_reason}</p>
        </div>
      </div>

      {/* Financial Breakdown */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4">Financial Analysis</h3>
          <div className="space-y-3">
            {[
              ['Product Price', `₹${r.product_price?.toLocaleString()}`],
              ['Salvage Value', `${r.salvage_value_percent}%`],
              ['Resale Value', `₹${r.resale_value?.toFixed(2)}`],
              ['Repair Cost', `₹${r.repair_cost?.toFixed(2)}`],
              ['Holding Cost', `₹${r.holding_cost?.toFixed(2)}`],
              ['Transport Cost', `₹${r.transport_cost?.toFixed(2)}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-white/50 text-sm">{k}</span>
                <span className="text-white font-medium text-sm">{v}</span>
              </div>
            ))}
            <div className="flex justify-between items-center pt-1">
              <span className="text-white font-bold">Net Recovery Value</span>
              <span className={`text-lg font-black ${(r.net_recovery_value||0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ₹{r.net_recovery_value?.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* AI Metadata */}
          <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-3">AI Decision Metadata</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Damage Level', r.damage_level],
                ['Fraud Risk', r.fraud_risk],
                ['Priority', r.priority_level],
                ['Status', r.status],
              ].map(([k, v]) => (
                <div key={k} className="bg-white/5 rounded-xl p-3">
                  <p className="text-white/40 text-xs">{k}</p>
                  <p className={`font-semibold text-sm mt-0.5 ${
                    v === 'High' ? 'text-red-400' : v === 'Medium' ? 'text-yellow-400' :
                    v === 'Low' ? 'text-green-400' : 'text-white'
                  }`}>{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sustainability */}
          <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-3">Sustainability</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/50">Reuse Possible</span><span className={r.reuse_possible ? 'text-green-400' : 'text-white/30'}>{r.reuse_possible ? '✓ Yes' : '✗ No'}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Recycling Needed</span><span className={r.recycling_needed ? 'text-blue-400' : 'text-white/30'}>{r.recycling_needed ? '✓ Yes' : '✗ No'}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Waste Reduction</span><span className="text-white">{r.waste_reduction}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Reasoning */}
      <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
        <h3 className="text-white font-semibold mb-3">AI Reasoning</h3>
        <p className="text-white/60 text-sm leading-relaxed">{r.ai_reasoning || 'No reasoning available.'}</p>
      </div>

      {/* Actions */}
      <div className="bg-navy-900 border border-white/10 rounded-2xl p-5">
        <h3 className="text-white font-semibold mb-4">Update Status</h3>
        <div className="flex gap-3 flex-wrap">
          {['pending','processing','completed','escalated'].map(s => (
            <button key={s} onClick={() => updateMut.mutate({ status: s })}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
                r.status === s ? 'bg-brand-500 text-white' : 'bg-white/10 text-white/50 hover:bg-white/20 hover:text-white'
              }`}>{s}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
