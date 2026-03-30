'use client'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { returnsApi } from '@/lib/api'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

const CATEGORIES = ['Electronics','Clothing','Home & Kitchen','Sports','Furniture','Books','Toys','Beauty','Automotive']
const ACTION_COLORS: Record<string, string> = {
  'Restock': '#22c55e', 'Repack and Discount': '#00ACC1',
  'Refurbish': '#3b82f6', 'Liquidate': '#FFB300', 'Scrap / E-Waste': '#ef4444',
}

export default function SubmitReturnPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    product_name: '', category: 'Electronics', product_price: '', days_since_purchase: '',
    return_reason: '', repair_cost: '0', warehouse_location: 'Mumbai',
    customer_email: '', customer_name: '', order_id: '', sku: '', supplier_name: '',
  })
  const [result, setResult] = useState<any>(null)

  const mutation = useMutation({
    mutationFn: () => returnsApi.create({ ...form, product_price: +form.product_price, days_since_purchase: +form.days_since_purchase, repair_cost: +form.repair_cost }),
    onSuccess: (res) => { setResult(res.data); setStep(2); toast.success('Return processed!') },
    onError: () => toast.error('Failed to process return'),
  })

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  const fieldClass = "w-full bg-navy-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 outline-none focus:border-brand-400 transition-colors"

  return (
    <div className="max-w-2xl mx-auto">
      {/* Steps indicator */}
      <div className="flex gap-2 mb-8">
        {['Product Details', 'Return Info', 'AI Decision'].map((s, i) => (
          <div key={s} className="flex-1 flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i <= step ? 'bg-brand-500 text-white' : 'bg-white/10 text-white/30'}`}>{i + 1}</div>
            <span className={`text-xs font-medium ${i <= step ? 'text-white' : 'text-white/30'}`}>{s}</span>
            {i < 2 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-brand-500' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="bg-navy-900 border border-white/10 rounded-2xl p-8 space-y-4">
            <h2 className="text-white font-bold text-lg mb-2">Product Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-white/50 text-xs mb-1.5 block">Product Name *</label>
                <input value={form.product_name} onChange={e => update('product_name', e.target.value)} placeholder="e.g. Bluetooth Headphones" className={fieldClass} />
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1.5 block">Category *</label>
                <select value={form.category} onChange={e => update('category', e.target.value)} className={fieldClass}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1.5 block">Product Price (₹) *</label>
                <input type="number" value={form.product_price} onChange={e => update('product_price', e.target.value)} placeholder="2999" className={fieldClass} />
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1.5 block">SKU</label>
                <input value={form.sku} onChange={e => update('sku', e.target.value)} placeholder="SKU-0001" className={fieldClass} />
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1.5 block">Supplier</label>
                <input value={form.supplier_name} onChange={e => update('supplier_name', e.target.value)} placeholder="Supplier name" className={fieldClass} />
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1.5 block">Order ID</label>
                <input value={form.order_id} onChange={e => update('order_id', e.target.value)} placeholder="ORD-12345" className={fieldClass} />
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1.5 block">Customer Email</label>
                <input value={form.customer_email} onChange={e => update('customer_email', e.target.value)} placeholder="customer@example.com" className={fieldClass} />
              </div>
            </div>
            <button onClick={() => setStep(1)} disabled={!form.product_name || !form.product_price}
              className="btn-brand w-full mt-4 disabled:opacity-40">Next →</button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="bg-navy-900 border border-white/10 rounded-2xl p-8 space-y-4">
            <h2 className="text-white font-bold text-lg mb-2">Return Information</h2>
            <div>
              <label className="text-white/50 text-xs mb-1.5 block">Return Reason * (be specific — AI reads this)</label>
              <textarea value={form.return_reason} onChange={e => update('return_reason', e.target.value)}
                placeholder="e.g. Product stopped working after 2 days, the screen has a dead spot and the charging port is loose"
                rows={3} className={fieldClass + ' resize-none'} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-white/50 text-xs mb-1.5 block">Days Since Purchase *</label>
                <input type="number" value={form.days_since_purchase} onChange={e => update('days_since_purchase', e.target.value)} placeholder="7" className={fieldClass} />
              </div>
              <div>
                <label className="text-white/50 text-xs mb-1.5 block">Est. Repair Cost (₹)</label>
                <input type="number" value={form.repair_cost} onChange={e => update('repair_cost', e.target.value)} placeholder="0" className={fieldClass} />
              </div>
              <div className="col-span-2">
                <label className="text-white/50 text-xs mb-1.5 block">Warehouse Location</label>
                <select value={form.warehouse_location} onChange={e => update('warehouse_location', e.target.value)} className={fieldClass}>
                  {['Mumbai','Delhi','Bangalore','Chennai','Hyderabad','Pune','Kolkata'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(0)} className="btn-outline flex-1">← Back</button>
              <button onClick={() => mutation.mutate()} disabled={!form.return_reason || !form.days_since_purchase || mutation.isPending}
                className="btn-brand flex-1 disabled:opacity-40 flex items-center justify-center gap-2">
                {mutation.isPending ? (<><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Processing...</>) : '🧠 Run AI Decision'}
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && result && (
          <motion.div key="step2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="space-y-4">
            <div className="bg-navy-900 border border-white/10 rounded-2xl p-8">
              <div className="text-center mb-6">
                <div className="text-5xl mb-3">🎯</div>
                <h2 className="text-white font-black text-2xl">AI Decision Complete</h2>
                <div className="inline-block mt-3 px-6 py-2 rounded-full font-bold text-lg" style={{ background: (ACTION_COLORS[result.recommended_action] || '#999') + '22', color: ACTION_COLORS[result.recommended_action] || '#999' }}>
                  {result.recommended_action}
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  ['Damage Level', result.damage_level],
                  ['Salvage Value', `${result.salvage_value_percent}%`],
                  ['Net Recovery', `₹${result.net_recovery_value?.toFixed(0)}`],
                  ['Fraud Risk', result.fraud_risk],
                ].map(([k, v]) => (
                  <div key={k} className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="text-white font-bold text-lg">{v}</div>
                    <div className="text-white/40 text-xs mt-0.5">{k}</div>
                  </div>
                ))}
              </div>
              <div className="bg-navy-950 rounded-xl p-4 text-sm text-white/60 leading-relaxed">
                <span className="text-teal-400 font-semibold">AI Reasoning: </span>{result.ai_reasoning}
              </div>
              {result.sustainability && (
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className={`rounded-xl p-3 text-center text-xs ${result.sustainability.reuse ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-white/30'}`}>
                    ♻️ Reuse {result.sustainability.reuse ? '✓' : '✗'}
                  </div>
                  <div className={`rounded-xl p-3 text-center text-xs ${result.sustainability.recycling_needed ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-white/30'}`}>
                    🔄 Recycle {result.sustainability.recycling_needed ? '✓' : '✗'}
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center text-xs text-white/50">
                    🌿 Waste: {result.sustainability.waste_reduction}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setStep(0); setResult(null); setForm(f => ({ ...f, product_name: '', return_reason: '', product_price: '' })) }}
                className="btn-outline flex-1">Process Another</button>
              <button onClick={() => router.push('/returns')} className="btn-brand flex-1">View All Returns →</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
