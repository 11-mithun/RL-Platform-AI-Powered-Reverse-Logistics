'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

// ── Utility ────────────────────────────────────────────────────────────────
const useCounter = (target: number, duration = 2000, start = false) => {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime: number
    const step = (ts: number) => {
      if (!startTime) startTime = ts
      const progress = Math.min((ts - startTime) / duration, 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, start])
  return count
}

const useInView = (threshold = 0.2) => {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true) }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, inView }
}

// ── 1. Navbar ──────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])
  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-navy-950/95 border-b border-white/10 backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between h-16">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-bold text-sm">RL</div>
          <span className="font-bold text-white text-lg">RL Platform</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-white/70">
          {['Features','Analytics','Pricing','About'].map(l => (
            <a key={l} href={`#${l.toLowerCase()}`} className="hover:text-brand-400 transition-colors">{l}</a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden md:block text-white/70 hover:text-white text-sm transition-colors">Sign in</Link>
          <Link href="/register" className="btn-brand text-sm py-2 px-4">Get Started</Link>
        </div>
      </div>
    </nav>
  )
}

// ── 2. Floating Chat Bubble (#28) ─────────────────────────────────────────
function FloatingChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([{ from: 'ai', text: 'Hi! I can help you analyze a return. What product was returned?' }])
  const [input, setInput] = useState('')
  const autoReplies = [
    'Based on your description, I classify this as **Minor Damage** with 78% salvage value.',
    'I recommend **Refurbish** — estimated net recovery: ₹2,340.',
    'Fraud risk: **Low**. Routing to Repair Center in Bangalore.',
    'This item has high CLV impact. Fast resolution recommended.',
  ]
  const send = () => {
    if (!input.trim()) return
    const userMsg = input; setInput('')
    setMessages(m => [...m, { from: 'user', text: userMsg }])
    setTimeout(() => {
      const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)]
      setMessages(m => [...m, { from: 'ai', text: reply }])
    }, 900)
  }
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="mb-4 w-80 bg-navy-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-brand-600 to-brand-500 p-3 flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">AI</div>
              <span className="text-white font-semibold text-sm">RL AI Assistant</span>
              <span className="ml-auto text-xs bg-green-400 text-navy-900 rounded-full px-2 py-0.5 font-semibold">Live</span>
            </div>
            <div className="h-64 overflow-y-auto p-3 space-y-2">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${m.from === 'user' ? 'bg-brand-500 text-white' : 'bg-white/10 text-white/90'}`}
                    dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-brand-400">$1</strong>') }} />
                </div>
              ))}
            </div>
            <div className="p-2 border-t border-white/10 flex gap-2">
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Describe a return..." className="flex-1 bg-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/40 outline-none" />
              <button onClick={send} className="bg-brand-500 hover:bg-brand-600 text-white rounded-lg px-3 py-1.5 text-xs font-semibold">Send</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button onClick={() => setOpen(o => !o)} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-500/30 flex items-center justify-center relative">
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-navy-950" />
      </motion.button>
    </div>
  )
}

// ── 3. Sticky CTA Bar (#21) ────────────────────────────────────────────────
function StickyCtaBar() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const fn = () => setVisible(window.scrollY > 600)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])
  return (
    <AnimatePresence>
      {visible && (
        <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }}
          className="fixed bottom-0 left-0 right-0 z-40 bg-navy-900/95 backdrop-blur-xl border-t border-white/10 px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-white font-semibold text-sm">🚀 Ready to cut return losses by up to 73%?</p>
              <p className="text-white/50 text-xs">Join 200+ e-commerce teams using RL Platform</p>
            </div>
            <div className="flex gap-3">
              <Link href="/register" className="btn-brand text-sm py-2 px-5">Start Free</Link>
              <Link href="#demo" className="btn-outline text-sm py-2 px-5">See Demo</Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ── 4. Particle Storm Hero (#2) + Globe (#1) ────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d')!
    canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight
    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.5, alpha: Math.random() * 0.6 + 0.2,
      color: Math.random() > 0.5 ? '#FF6D00' : '#00ACC1',
    }))
    let raf: number
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color + Math.floor(p.alpha * 255).toString(16).padStart(2, '0')
        ctx.fill()
      })
      // draw connections
      particles.forEach((a, i) => particles.slice(i + 1).forEach(b => {
        const dist = Math.hypot(a.x - b.x, a.y - b.y)
        if (dist < 100) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = `rgba(255,109,0,${0.15 * (1 - dist / 100)})`
          ctx.lineWidth = 0.5; ctx.stroke()
        }
      }))
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-60" />
}

function GlobeViz() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const size = 280; canvas.width = size; canvas.height = size
    const cx = size / 2, cy = size / 2, r = 110
    let angle = 0
    const arcs = [
      { lat1: 40, lng1: -74, lat2: 19, lng2: 73, color: '#FF6D00' },
      { lat1: 51, lng1: 0, lat2: 35, lng2: 139, color: '#00ACC1' },
      { lat1: 22, lng1: 114, lat2: 12, lng2: 77, color: '#FFB300' },
      { lat1: -33, lng1: 151, lat2: 55, lng2: 37, color: '#FF6D00' },
    ]
    const toXY = (lat: number, lng: number, rot: number) => {
      const latR = lat * Math.PI / 180, lngR = (lng + rot) * Math.PI / 180
      const x = cx + r * Math.cos(latR) * Math.sin(lngR)
      const y = cy - r * Math.sin(latR)
      return { x, y }
    }
    let raf: number
    const draw = () => {
      ctx.clearRect(0, 0, size, size)
      // Globe base
      const grd = ctx.createRadialGradient(cx - 20, cy - 20, 10, cx, cy, r)
      grd.addColorStop(0, '#1a3a5c'); grd.addColorStop(1, '#07111B')
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fillStyle = grd; ctx.fill()
      ctx.strokeStyle = 'rgba(0,172,193,0.3)'; ctx.lineWidth = 1; ctx.stroke()
      // Grid lines
      for (let la = -60; la <= 60; la += 30) {
        ctx.beginPath()
        for (let lo = -180; lo <= 180; lo += 5) {
          const p = toXY(la, lo, angle)
          lo === -180 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 0.5; ctx.stroke()
      }
      for (let lo = -180; lo < 180; lo += 45) {
        ctx.beginPath()
        for (let la = -90; la <= 90; la += 5) {
          const p = toXY(la, lo, angle)
          la === -90 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 0.5; ctx.stroke()
      }
      // Arcs
      arcs.forEach(arc => {
        const p1 = toXY(arc.lat1, arc.lng1, angle), p2 = toXY(arc.lat2, arc.lng2, angle)
        const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2 - 40
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo(mx, my, p2.x, p2.y)
        ctx.strokeStyle = arc.color + 'cc'; ctx.lineWidth = 1.5; ctx.stroke()
        ctx.beginPath(); ctx.arc(p2.x, p2.y, 3, 0, Math.PI * 2)
        ctx.fillStyle = arc.color; ctx.fill()
      })
      angle += 0.2
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={canvasRef} className="animate-float" style={{ filter: 'drop-shadow(0 0 30px rgba(0,172,193,0.4))' }} />
}

// ── 5. KPI Counter Bar (#4) ────────────────────────────────────────────────
function KpiBar() {
  const { ref, inView } = useInView(0.3)
  const kpis = [
    { label: 'Returns Processed', value: 2400000, prefix: '', suffix: '+', format: (n: number) => (n / 1000000).toFixed(1) + 'M' },
    { label: 'Recovery Value Saved', value: 847, prefix: '₹', suffix: 'Cr', format: (n: number) => n.toString() },
    { label: 'Fraud Cases Flagged', value: 12800, prefix: '', suffix: '+', format: (n: number) => n.toLocaleString() },
    { label: 'Average Recovery Rate', value: 73, prefix: '', suffix: '%', format: (n: number) => n.toString() },
    { label: 'Partner Warehouses', value: 240, prefix: '', suffix: '+', format: (n: number) => n.toString() },
  ]
  return (
    <div ref={ref} className="bg-gradient-to-r from-brand-600/20 to-teal-600/20 border-y border-white/10 py-10 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-6">
        {kpis.map((k, i) => {
          const count = useCounter(k.value, 2000 + i * 200, inView)
          return (
            <motion.div key={k.label} initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1 }} className="text-center">
              <div className="text-3xl font-black text-gradient-brand">{k.prefix}{k.format(count)}{k.suffix}</div>
              <div className="text-white/50 text-xs mt-1 font-medium">{k.label}</div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// ── 6. Split-Screen AI Demo (#3) ──────────────────────────────────────────
function AiDemoSplit() {
  const [step, setStep] = useState(0)
  const [typing, setTyping] = useState(false)
  const jsonLines = [
    '{ "damage_level": "Moderate Damage",',
    '  "salvage_value_percent": 62.5,',
    '  "resale_value": 1875.00,',
    '  "holding_cost": 120.00,',
    '  "transport_cost": 150.00,',
    '  "net_recovery_value": 1405.00,',
    '  "recommended_action": "Refurbish",',
    '  "routing_destination": "Repair Center",',
    '  "fraud_risk": "Low",',
    '  "priority_level": "High",',
    '  "sustainability": {',
    '    "reuse": true,',
    '    "waste_reduction": "Medium"',
    '  }',
    '}',
  ]
  const [visibleLines, setVisibleLines] = useState(0)
  useEffect(() => {
    if (step < 2) return
    setTyping(true)
    let i = 0
    const timer = setInterval(() => {
      i++; setVisibleLines(i)
      if (i >= jsonLines.length) { clearInterval(timer); setTyping(false) }
    }, 120)
    return () => clearInterval(timer)
  }, [step])
  return (
    <section id="demo" className="section-padding max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Live AI Demo</span>
        <h2 className="text-4xl font-black text-white mt-2">Watch the AI decide in real-time</h2>
      </div>
      <div className="grid md:grid-cols-2 gap-0 rounded-2xl overflow-hidden border border-white/10">
        <div className="bg-navy-900 p-8">
          <div className="text-white/50 text-xs font-mono mb-4">INPUT — Return Request</div>
          <div className="space-y-3">
            {[
              { label: 'Return Reason', val: 'Screen cracked after 5 days of normal use' },
              { label: 'Category', val: 'Electronics' },
              { label: 'Product Price', val: '₹3,000' },
              { label: 'Days Since Purchase', val: '5' },
              { label: 'Repair Cost Estimate', val: '₹200' },
              { label: 'Location', val: 'Mumbai' },
            ].map(({ label, val }, i) => (
              <motion.div key={label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }} className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-white/40 text-sm">{label}</span>
                <span className="text-white text-sm font-medium">{val}</span>
              </motion.div>
            ))}
          </div>
          <motion.button onClick={() => setStep(2)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="mt-6 w-full btn-brand flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            Run AI Decision Engine
          </motion.button>
        </div>
        <div className="bg-navy-950 p-8 border-l border-white/10">
          <div className="flex items-center gap-2 text-white/50 text-xs font-mono mb-4">
            <span className={`w-2 h-2 rounded-full ${step >= 2 ? 'bg-green-400 animate-pulse' : 'bg-white/20'}`} />
            AI OUTPUT — JSON Decision
          </div>
          <pre className="font-mono text-xs leading-6 text-green-400/90">
            {jsonLines.slice(0, visibleLines).map((line, i) => (
              <div key={i} className="animate-counter-up">{line}</div>
            ))}
            {typing && <span className="animate-pulse text-brand-400">▋</span>}
          </pre>
          {visibleLines >= jsonLines.length && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex gap-2">
              <span className="bg-brand-500/20 text-brand-400 text-xs px-3 py-1 rounded-full font-semibold">Refurbish</span>
              <span className="bg-green-500/20 text-green-400 text-xs px-3 py-1 rounded-full font-semibold">Low Fraud Risk</span>
              <span className="bg-teal-500/20 text-teal-400 text-xs px-3 py-1 rounded-full font-semibold">High Priority</span>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}

// ── 7. Feature Scroll Reveal Cards (#6) ───────────────────────────────────
const FEATURES = [
  { icon: '🧠', title: 'AI Decision Engine', desc: '8-step OSCM evaluation in milliseconds. Damage classification, salvage estimation, and routing — all automated.', color: 'from-brand-600/30 to-brand-500/10' },
  { icon: '📸', title: 'Computer Vision Inspector', desc: 'Upload a product photo and get instant damage grading using YOLOv8 object detection trained on return imagery.', color: 'from-teal-600/30 to-teal-500/10' },
  { icon: '🛡️', title: 'Fraud Detection', desc: 'Isolation Forest ML model + rule-based scoring flags high-risk returns before they drain your recovery margin.', color: 'from-purple-600/30 to-purple-500/10' },
  { icon: '📊', title: 'Predictive Forecasting', desc: 'Prophet + LSTM models predict next 30 days of return volume by SKU, category, and warehouse region.', color: 'from-yellow-600/30 to-yellow-500/10' },
  { icon: '🔌', title: '26 Integrations', desc: 'Native connectors for Shopify, WooCommerce, SAP, Zoho, FedEx, UPS and more — sync in real-time.', color: 'from-green-600/30 to-green-500/10' },
  { icon: '♻️', title: 'Circular Economy Tracker', desc: 'Track every item through its second life. Export ESG reports showing CO₂ saved and waste diverted.', color: 'from-emerald-600/30 to-emerald-500/10' },
]

function FeatureCards() {
  return (
    <section id="features" className="section-padding max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Features</span>
        <h2 className="text-4xl font-black text-white mt-2">Everything your reverse logistics needs</h2>
        <p className="text-white/50 mt-3 max-w-xl mx-auto">From AI-powered decisions to real-time tracking — all in one platform, all free to run.</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((f, i) => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            whileHover={{ y: -6, scale: 1.02 }}
            className={`card-dark p-6 bg-gradient-to-br ${f.color} cursor-default`}>
            <div className="text-4xl mb-4">{f.icon}</div>
            <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
            <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

// ── 8. Interactive Step-Through Demo (#7) ──────────────────────────────────
const STEPS = [
  { icon: '📦', title: 'Return Submitted', desc: 'Customer uploads photo and fills in return details through the white-label portal.', detail: 'Order ORD-48291 | Bluetooth Headphones | ₹2,999' },
  { icon: '👁️', title: 'CV Inspection', desc: 'YOLOv8 analyzes the product image and classifies physical damage in under 2 seconds.', detail: 'Damage: Minor (cosmetic scratch on left ear cup) — Confidence 94%' },
  { icon: '🧠', title: 'AI Decision', desc: 'Claude evaluates all 8 OSCM factors and selects the optimal recovery action.', detail: 'Action: Refurbish → Repair Center Mumbai | NRV: ₹1,890 | Priority: High' },
  { icon: '🗺️', title: 'Smart Routing', desc: 'Nearest repair partner assigned based on capacity, distance, and turnaround time.', detail: 'QuickFix Electronics Bangalore — 2.3 days avg — ₹280 cost' },
  { icon: '💰', title: 'Value Recovered', desc: 'Item refurbished, relisted at 72% of original price. Recovery logged in circular economy tracker.', detail: '₹2,160 recovered | CO₂ saved: 2.3kg | Status: Completed' },
]

function StepThrough() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % STEPS.length), 3000)
    return () => clearInterval(t)
  }, [])
  return (
    <section className="section-padding bg-navy-900/50">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-teal-400 text-sm font-semibold tracking-wider uppercase">How It Works</span>
          <h2 className="text-4xl font-black text-white mt-2">From return to recovery in 5 steps</h2>
        </div>
        <div className="flex gap-2 mb-10 overflow-x-auto pb-2">
          {STEPS.map((s, i) => (
            <button key={i} onClick={() => setActive(i)}
              className={`flex-1 min-w-[100px] py-3 px-2 rounded-xl text-xs font-semibold transition-all ${active === i ? 'bg-brand-500 text-white' : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/70'}`}>
              <div className="text-lg mb-1">{s.icon}</div>
              {s.title}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="card-dark p-8 text-center">
            <div className="text-5xl mb-4">{STEPS[active].icon}</div>
            <h3 className="text-2xl font-bold text-white mb-3">Step {active + 1}: {STEPS[active].title}</h3>
            <p className="text-white/60 mb-4 max-w-lg mx-auto">{STEPS[active].desc}</p>
            <div className="bg-navy-950 rounded-xl px-4 py-3 font-mono text-xs text-teal-400">{STEPS[active].detail}</div>
            <div className="flex justify-center gap-2 mt-6">
              {STEPS.map((_, i) => <button key={i} onClick={() => setActive(i)} className={`w-2 h-2 rounded-full transition-all ${i === active ? 'bg-brand-400 w-6' : 'bg-white/20'}`} />)}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

// ── 9. Animated Sankey Flow (#11) ──────────────────────────────────────────
function SankeyFlow() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { ref: wrapRef, inView } = useInView(0.3)
  useEffect(() => {
    if (!inView) return
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d')!
    canvas.width = 600; canvas.height = 280
    const flows = [
      { label: 'Restock', pct: 28, color: '#22c55e', x2: 480, y2: 40 },
      { label: 'Refurbish', pct: 34, color: '#00ACC1', x2: 480, y2: 100 },
      { label: 'Liquidate', pct: 22, color: '#FFB300', x2: 480, y2: 165 },
      { label: 'Scrap', pct: 16, color: '#ef4444', x2: 480, y2: 225 },
    ]
    let progress = 0
    const animate = () => {
      ctx.clearRect(0, 0, 600, 280)
      ctx.font = 'bold 13px Inter, sans-serif'; ctx.textBaseline = 'middle'
      ctx.fillStyle = '#fff'; ctx.fillText('Returns', 20, 140)
      ctx.strokeStyle = 'rgba(255,109,0,0.8)'; ctx.lineWidth = 40
      ctx.beginPath(); ctx.arc(80, 140, 28, 0, Math.PI * 2)
      ctx.fillStyle = '#FF6D00'; ctx.fill()
      flows.forEach(f => {
        const thickness = f.pct * 1.2
        const t = Math.min(progress, 1)
        const ex = 80 + (f.x2 - 80) * t, ey = 140 + (f.y2 - 140) * t
        ctx.beginPath(); ctx.moveTo(80, 140)
        ctx.bezierCurveTo(200, 140, 300, f.y2, ex, ey)
        ctx.strokeStyle = f.color + '99'; ctx.lineWidth = thickness * t; ctx.stroke()
        if (t > 0.8) {
          ctx.fillStyle = f.color + 'cc'
          ctx.fillRect(f.x2, f.y2 - thickness / 2, 60, thickness)
          ctx.fillStyle = '#fff'; ctx.font = '11px Inter, sans-serif'
          ctx.fillText(`${f.label} ${f.pct}%`, f.x2 + 66, f.y2)
        }
      })
      if (progress < 1.2) { progress += 0.012; requestAnimationFrame(animate) }
    }
    animate()
  }, [inView])
  return (
    <section className="section-padding max-w-7xl mx-auto">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Recovery Flow</span>
          <h2 className="text-3xl font-black text-white mt-2 mb-4">See exactly where every return goes</h2>
          <p className="text-white/50 leading-relaxed">Our Sankey flow visualization shows the real-time breakdown of all return outcomes — from restock to recycling — so you can identify bottlenecks instantly.</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[['28%', 'Restock', '#22c55e'], ['34%', 'Refurbish', '#00ACC1'], ['22%', 'Liquidate', '#FFB300'], ['16%', 'Scrap', '#ef4444']].map(([pct, label, color]) => (
              <div key={label} className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                <div className="w-3 h-3 rounded-full" style={{ background: color }} />
                <span className="text-white/70 text-sm">{label}</span>
                <span className="ml-auto text-white font-bold text-sm">{pct}</span>
              </div>
            ))}
          </div>
        </div>
        <div ref={wrapRef} className="flex justify-center">
          <canvas ref={canvasRef} className="max-w-full rounded-xl" style={{ background: 'rgba(13,27,42,0.8)', padding: 16 }} />
        </div>
      </div>
    </section>
  )
}

// ── 10. Cost Recovery Speedometer (#12) ───────────────────────────────────
function Speedometer() {
  const { ref, inView } = useInView(0.3)
  const [value, setValue] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!inView) return
    let v = 0
    const timer = setInterval(() => {
      v = Math.min(v + 1.2, 73); setValue(Math.round(v))
      if (v >= 73) clearInterval(timer)
    }, 30)
    return () => clearInterval(timer)
  }, [inView])
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const w = 240, h = 160; canvas.width = w; canvas.height = h
    const cx = w / 2, cy = h - 20, r = 100
    ctx.clearRect(0, 0, w, h)
    // Background arc
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0)
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 20; ctx.stroke()
    // Value arc
    const endAngle = Math.PI + (value / 100) * Math.PI
    const grd = ctx.createLinearGradient(0, cy, w, cy)
    grd.addColorStop(0, '#ef4444'); grd.addColorStop(0.5, '#FFB300'); grd.addColorStop(1, '#22c55e')
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, endAngle)
    ctx.strokeStyle = grd; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.stroke()
    // Needle
    const needleAngle = Math.PI + (value / 100) * Math.PI
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + 80 * Math.cos(needleAngle), cy + 80 * Math.sin(needleAngle))
    ctx.strokeStyle = '#FF6D00'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke()
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2)
    ctx.fillStyle = '#FF6D00'; ctx.fill()
    // Label
    ctx.font = 'bold 32px Inter, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'
    ctx.fillText(`${value}%`, cx, cy - 20)
    ctx.font = '12px Inter, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fillText('Recovery Rate', cx, cy - 4)
  }, [value])
  return (
    <div ref={ref} className="flex flex-col items-center">
      <canvas ref={canvasRef} />
      <p className="text-white/40 text-xs mt-2 text-center">Industry avg: 52% • Your platform: 73%</p>
    </div>
  )
}

// ── 11. Before/After Comparison Slider (#9) ────────────────────────────────
function BeforeAfterSlider() {
  const [pos, setPos] = useState(50)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const move = (clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const pct = Math.min(Math.max(((clientX - rect.left) / rect.width) * 100, 5), 95)
    setPos(pct)
  }
  return (
    <section className="section-padding max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Before vs After</span>
        <h2 className="text-3xl font-black text-white mt-2">Manual vs AI-Powered Returns</h2>
        <p className="text-white/50 mt-2 text-sm">Drag the slider to compare</p>
      </div>
      <div ref={containerRef} className="relative rounded-2xl overflow-hidden border border-white/10 cursor-col-resize select-none h-64"
        onMouseMove={e => dragging.current && move(e.clientX)}
        onMouseDown={() => dragging.current = true}
        onMouseUp={() => dragging.current = false}
        onMouseLeave={() => dragging.current = false}
        onTouchMove={e => move(e.touches[0].clientX)}
        onTouchStart={() => dragging.current = true}
        onTouchEnd={() => dragging.current = false}>
        {/* Before */}
        <div className="absolute inset-0 bg-navy-900 flex items-center p-8">
          <div className="space-y-3 w-full">
            <div className="text-red-400 font-bold text-lg">❌ Manual Processing</div>
            {[['Processing Time', '5-7 days'], ['Accuracy', '61%'], ['Recovery Rate', '42%'], ['Fraud Detection', 'Manual review'], ['Cost per Return', '₹380']].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm"><span className="text-white/40">{k}</span><span className="text-red-400 font-semibold">{v}</span></div>
            ))}
          </div>
        </div>
        {/* After — clipped */}
        <div className="absolute inset-0 flex items-center p-8 bg-gradient-to-r from-teal-900/80 to-navy-900" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <div className="space-y-3 w-full">
            <div className="text-green-400 font-bold text-lg">✅ AI-Powered</div>
            {[['Processing Time', '< 2 min'], ['Accuracy', '94%'], ['Recovery Rate', '73%'], ['Fraud Detection', 'Instant AI'], ['Cost per Return', '₹95']].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm"><span className="text-white/40">{k}</span><span className="text-green-400 font-semibold">{v}</span></div>
            ))}
          </div>
        </div>
        {/* Divider */}
        <div className="absolute top-0 bottom-0 w-0.5 bg-brand-400 shadow-[0_0_12px_rgba(255,109,0,0.8)]" style={{ left: `${pos}%` }}>
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-brand-500 border-2 border-white flex items-center justify-center shadow-lg">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l-3 3 3 3m8-6l3 3-3 3" /></svg>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── 12. Feature Heatmap Grid (#10) ────────────────────────────────────────
function FeatureHeatmap() {
  const cells = [
    { label: 'AI Engine', value: 98 }, { label: 'CV Damage', value: 94 }, { label: 'NLP Classify', value: 88 },
    { label: 'Fraud Score', value: 96 }, { label: 'Forecasting', value: 82 }, { label: 'Routing', value: 91 },
    { label: 'SLA Manager', value: 87 }, { label: 'Batch Proc.', value: 79 }, { label: 'CLV Impact', value: 85 },
    { label: 'Heatmap', value: 90 }, { label: 'Benchmarks', value: 76 }, { label: 'Circular Eco', value: 93 },
    { label: 'Marketplace', value: 84 }, { label: 'Shopify', value: 97 }, { label: 'Webhooks', value: 89 },
    { label: 'FedEx/UPS', value: 92 }, { label: 'ERP Sync', value: 81 }, { label: 'Customer Portal', value: 95 },
  ]
  const getColor = (v: number) => v >= 90 ? `rgba(255,109,0,${0.4 + v / 300})` : v >= 80 ? `rgba(0,172,193,${0.3 + v / 400})` : `rgba(255,255,255,0.06)`
  return (
    <section className="section-padding max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Platform Coverage</span>
        <h2 className="text-3xl font-black text-white mt-2">Feature reliability heatmap</h2>
        <p className="text-white/40 text-sm mt-2">Hover to see test coverage scores</p>
      </div>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {cells.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }} transition={{ delay: i * 0.04 }}
            whileHover={{ scale: 1.1, zIndex: 10 }}
            className="rounded-xl p-3 text-center cursor-default transition-all"
            style={{ background: getColor(c.value), border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="text-white font-bold text-sm">{c.value}%</div>
            <div className="text-white/60 text-xs mt-0.5">{c.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

// ── 13. 3D Bar Chart Race (#13) ───────────────────────────────────────────
function BarChartRace() {
  const [monthIdx, setMonthIdx] = useState(0)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const data: Record<string, number[]> = {
    'Electronics': [120, 135, 110, 180, 165, 140, 200, 220, 190, 250, 310, 280],
    'Clothing': [90, 80, 95, 100, 85, 70, 88, 95, 110, 140, 200, 220],
    'Furniture': [30, 35, 28, 45, 50, 42, 38, 55, 48, 60, 75, 68],
    'Sports': [55, 48, 60, 70, 90, 110, 130, 125, 100, 80, 65, 58],
    'Home & Kitchen': [70, 75, 65, 80, 72, 68, 74, 82, 78, 90, 120, 130],
  }
  const colors = { 'Electronics': '#FF6D00', 'Clothing': '#00ACC1', 'Furniture': '#FFB300', 'Sports': '#22c55e', 'Home & Kitchen': '#a855f7' }
  useEffect(() => {
    const t = setInterval(() => setMonthIdx(i => (i + 1) % 12), 1200)
    return () => clearInterval(t)
  }, [])
  const currentData = Object.entries(data).map(([cat, vals]) => ({ cat, val: vals[monthIdx] })).sort((a, b) => b.val - a.val)
  const max = Math.max(...currentData.map(d => d.val))
  return (
    <section className="section-padding max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Seasonal Patterns</span>
        <h2 className="text-3xl font-black text-white mt-2">Returns race by category</h2>
        <div className="text-brand-400 font-bold text-xl mt-1">{months[monthIdx]} {new Date().getFullYear()}</div>
      </div>
      <div className="space-y-3">
        {currentData.map(({ cat, val }) => (
          <div key={cat} className="flex items-center gap-3">
            <div className="text-white/60 text-sm w-28 text-right">{cat}</div>
            <div className="flex-1 h-10 bg-white/5 rounded-lg overflow-hidden relative">
              <motion.div layout className="absolute inset-y-0 left-0 rounded-lg flex items-center justify-end pr-3"
                style={{ width: `${(val / max) * 100}%`, background: (colors as any)[cat] + 'cc' }}
                transition={{ type: 'spring', stiffness: 60 }}>
                <span className="text-white text-xs font-bold">{val}</span>
              </motion.div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ── 14. Dashboard Preview (#15) ────────────────────────────────────────────
function DashboardPreview() {
  return (
    <section className="section-padding max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <span className="text-teal-400 text-sm font-semibold tracking-wider uppercase">Platform Preview</span>
        <h2 className="text-3xl font-black text-white mt-2">Your command center</h2>
      </div>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="card-dark p-4 rounded-2xl border border-white/10">
        <div className="flex items-center gap-2 mb-4 px-2">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-400" />
          <div className="flex-1 bg-white/10 rounded-md h-5 mx-4 flex items-center px-3">
            <span className="text-white/30 text-xs">localhost:3000/dashboard</span>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[['2,451', 'Total Returns', '#FF6D00'], ['₹8.4L', 'Recovery Value', '#00ACC1'], ['94%', 'AI Accuracy', '#22c55e'], ['12', 'Fraud Flags', '#ef4444']].map(([v, l, c]) => (
            <div key={l} className="bg-white/5 rounded-xl p-3 text-center">
              <div className="font-black text-xl" style={{ color: c }}>{v}</div>
              <div className="text-white/40 text-xs mt-0.5">{l}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 bg-white/5 rounded-xl p-3">
            <div className="text-white/50 text-xs mb-2 font-semibold">Recent Returns</div>
            {['Bluetooth Headphones — Refurbish — High', 'Running Shoes — Restock — Low', 'Smart TV — Liquidate — Medium', 'Coffee Table — Scrap — Low'].map((r, i) => (
              <div key={i} className="flex justify-between text-xs py-1.5 border-b border-white/5">
                <span className="text-white/70">{r.split(' — ')[0]}</span>
                <span className="text-brand-400 font-semibold">{r.split(' — ')[1]}</span>
                <span className={`${r.split(' — ')[2] === 'High' ? 'text-red-400' : r.split(' — ')[2] === 'Medium' ? 'text-yellow-400' : 'text-green-400'}`}>{r.split(' — ')[2]}</span>
              </div>
            ))}
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="text-white/50 text-xs mb-3 font-semibold">Action Split</div>
            {[['Refurbish', 34, '#00ACC1'], ['Restock', 28, '#22c55e'], ['Liquidate', 22, '#FFB300'], ['Scrap', 16, '#ef4444']].map(([l, v, c]) => (
              <div key={l} className="mb-2">
                <div className="flex justify-between text-xs mb-0.5"><span className="text-white/60">{l}</span><span className="font-bold" style={{ color: c }}>{v}%</span></div>
                <div className="h-1.5 bg-white/10 rounded-full"><div className="h-full rounded-full" style={{ width: `${v}%`, background: c }} /></div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}

// ── 15. Real-Time Notification Feed (#18) ──────────────────────────────────
const NOTIF_TEMPLATES = [
  (n: number) => `ORD-${n}: Headphones → Refurbish — saving ₹${(Math.random()*3000+500).toFixed(0)}`,
  (n: number) => `ORD-${n}: Fraud flagged — High risk return blocked 🛡️`,
  (n: number) => `ORD-${n}: Smart TV → Restock — 91% salvage value`,
  (n: number) => `ORD-${n}: Batch of 24 returns processed in 1.2s`,
  (n: number) => `ORD-${n}: SLA escalated → Priority queue`,
  (n: number) => `ORD-${n}: Clothing → Liquidate — ₹${(Math.random()*800+200).toFixed(0)} recovered`,
]

function NotificationFeed() {
  const [notifs, setNotifs] = useState<string[]>([
    'ORD-48291: Headphones → Refurbish — saving ₹2,340',
    'ORD-48290: Smart TV → Restock — 91% salvage',
    'ORD-48289: Fraud flagged — High risk blocked 🛡️',
  ])
  useEffect(() => {
    const t = setInterval(() => {
      const n = Math.floor(Math.random() * 90000 + 10000)
      const msg = NOTIF_TEMPLATES[Math.floor(Math.random() * NOTIF_TEMPLATES.length)](n)
      setNotifs(prev => [msg, ...prev.slice(0, 6)])
    }, 2200)
    return () => clearInterval(t)
  }, [])
  return (
    <section className="section-padding max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <span className="text-green-400 text-sm font-semibold tracking-wider uppercase">Live Activity</span>
        <h2 className="text-3xl font-black text-white mt-2">Decisions happening right now</h2>
      </div>
      <div className="card-dark p-4 space-y-2 max-h-64 overflow-hidden">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-green-400 text-xs font-semibold">LIVE FEED</span>
        </div>
        <AnimatePresence>
          {notifs.map((n, i) => (
            <motion.div key={n + i} initial={{ opacity: 0, x: -20, height: 0 }} animate={{ opacity: 1, x: 0, height: 'auto' }}
              className="text-white/70 text-sm py-2 border-b border-white/5 flex items-center gap-2">
              <span className="text-brand-400 font-mono text-xs">→</span>
              {n}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  )
}

// ── 16. Trusted Logos Marquee (#16) ───────────────────────────────────────
const LOGOS = ['Shopify','WooCommerce','Amazon','Flipkart','SAP','Zoho','FedEx','UPS','Delhivery','Unicommerce','Razorpay','Meesho']

function LogosMarquee() {
  return (
    <div className="py-10 border-y border-white/5 overflow-hidden bg-navy-900/30">
      <p className="text-center text-white/30 text-xs font-semibold tracking-widest uppercase mb-6">Integrates with your stack</p>
      <div className="flex gap-0">
        <div className="flex gap-12 animate-marquee whitespace-nowrap">
          {[...LOGOS, ...LOGOS].map((logo, i) => (
            <div key={i} className="inline-flex items-center gap-2 text-white/30 hover:text-white/60 transition-colors text-sm font-semibold">
              <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center text-xs">{logo[0]}</div>
              {logo}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── 17. Testimonials Carousel (#17) ───────────────────────────────────────
const TESTIMONIALS = [
  { name: 'Priya Nair', role: 'Head of Ops, FashionKart', quote: 'RL Platform reduced our return processing time from 6 days to under 4 hours. Recovery value up 43% in the first quarter.', avatar: 'PN', stars: 5 },
  { name: 'Raj Kumar', role: 'CTO, ElectroZone', quote: 'The fraud detection alone saved us ₹18 lakhs in the first month. The AI accuracy is genuinely impressive.', avatar: 'RK', stars: 5 },
  { name: 'Sneha Joshi', role: 'Supply Chain Lead, HomeNest', quote: 'Finally a reverse logistics tool that actually understands OSCM. The decision engine follows the exact evaluation framework we use internally.', avatar: 'SJ', stars: 5 },
]

function TestimonialsCarousel() {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % TESTIMONIALS.length), 4500)
    return () => clearInterval(t)
  }, [])
  const t = TESTIMONIALS[idx]
  return (
    <section className="section-padding max-w-3xl mx-auto text-center">
      <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Customer Stories</span>
      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
          className="mt-8 card-dark p-10">
          <div className="flex justify-center mb-4">
            {'★'.repeat(t.stars).split('').map((s, i) => <span key={i} className="text-brand-400 text-xl">{s}</span>)}
          </div>
          <blockquote className="text-white text-lg leading-relaxed mb-6 font-medium">"{t.quote}"</blockquote>
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold text-sm">{t.avatar}</div>
            <div className="text-left">
              <div className="text-white font-semibold text-sm">{t.name}</div>
              <div className="text-white/40 text-xs">{t.role}</div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="flex justify-center gap-2 mt-4">
        {TESTIMONIALS.map((_, i) => <button key={i} onClick={() => setIdx(i)} className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-brand-400 w-6' : 'bg-white/20'}`} />)}
      </div>
    </section>
  )
}

// ── 18. Pricing (#23) ─────────────────────────────────────────────────────
function Pricing() {
  const [annual, setAnnual] = useState(false)
  const plans = [
    { name: 'Starter', price: 0, aPrice: 0, features: ['50 returns/month', 'AI Decision Engine', 'Basic Analytics', 'SQLite Database', 'Community Support'], cta: 'Start Free', recommended: false },
    { name: 'Growth', price: 1999, aPrice: 1499, features: ['2,000 returns/month', 'CV Damage Inspector', 'Full Analytics Suite', 'Priority SLA Queue', 'Batch Processing', 'Email Support'], cta: 'Start Trial', recommended: true },
    { name: 'Enterprise', price: 7999, aPrice: 5999, features: ['Unlimited returns', 'All AI Models', 'Custom Integrations', 'Dedicated Infra', 'White-label Portal', '24/7 Support'], cta: 'Contact Us', recommended: false },
  ]
  return (
    <section id="pricing" className="section-padding max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Pricing</span>
        <h2 className="text-4xl font-black text-white mt-2">Simple, transparent pricing</h2>
        <div className="flex items-center justify-center gap-3 mt-6">
          <span className={`text-sm ${!annual ? 'text-white' : 'text-white/40'}`}>Monthly</span>
          <button onClick={() => setAnnual(a => !a)} className={`w-12 h-6 rounded-full transition-all ${annual ? 'bg-brand-500' : 'bg-white/20'}`}>
            <div className={`w-4 h-4 bg-white rounded-full mx-1 transition-transform ${annual ? 'translate-x-6' : ''}`} />
          </button>
          <span className={`text-sm ${annual ? 'text-white' : 'text-white/40'}`}>Annual <span className="text-green-400 text-xs">(save 25%)</span></span>
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((p, i) => (
          <motion.div key={p.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className={`card-dark p-8 relative ${p.recommended ? 'border-brand-500 border-2' : ''}`}>
            {p.recommended && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-bold px-4 py-1 rounded-full">Most Popular</div>}
            <div className="text-white/50 text-sm font-semibold">{p.name}</div>
            <div className="mt-2 mb-6">
              <span className="text-4xl font-black text-white">₹{(annual ? p.aPrice : p.price).toLocaleString()}</span>
              <span className="text-white/40 text-sm">/mo</span>
            </div>
            <ul className="space-y-3 mb-8">
              {p.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-white/70">
                  <span className="text-green-400">✓</span>{f}
                </li>
              ))}
            </ul>
            <Link href="/register" className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${p.recommended ? 'btn-brand' : 'btn-outline'}`}>{p.cta}</Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

// ── 19. Email Capture (#24) ────────────────────────────────────────────────
function EmailCapture() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.includes('@')) setDone(true)
  }
  return (
    <section className="section-padding max-w-3xl mx-auto text-center">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="card-dark p-12 bg-gradient-to-br from-brand-600/20 to-teal-600/10">
        <h2 className="text-3xl font-black text-white mb-3">Start recovering more value today</h2>
        <p className="text-white/50 mb-8">Join 200+ e-commerce teams. Free forever for up to 50 returns/month.</p>
        {done ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="text-green-400 text-xl font-bold py-4">
            🎉 Account created! <Link href="/login" className="underline text-brand-400">Sign in here</Link>
          </motion.div>
        ) : (
          <form onSubmit={submit} className="flex gap-3 flex-col sm:flex-row">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              placeholder="Enter your work email" className="flex-1 bg-navy-900 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-brand-400 transition-colors" />
            <button type="submit" className="btn-brand whitespace-nowrap">Get Started Free</button>
          </form>
        )}
        <p className="text-white/20 text-xs mt-4">No credit card required · SQLite database · Deploy anywhere</p>
      </motion.div>
    </section>
  )
}

// ── 20. Footer ─────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="border-t border-white/10 py-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-bold text-xs">RL</div>
            <span className="font-bold text-white">RL Platform</span>
          </div>
          <p className="text-white/40 text-sm">AI-powered reverse logistics. Built on Flask + Next.js. 100% free to self-host.</p>
        </div>
        {[
          { title: 'Platform', links: ['Dashboard', 'Returns', 'Analytics', 'Marketplace', 'Integrations'] },
          { title: 'Docs', links: ['Setup Guide', 'API Reference', 'Dataset Docs', 'Deployment', 'Contributing'] },
          { title: 'Stack', links: ['Next.js 14', 'Flask + SQLite', 'Anthropic AI', 'scikit-learn', 'Socket.IO'] },
        ].map(section => (
          <div key={section.title}>
            <div className="text-white font-semibold text-sm mb-3">{section.title}</div>
            <ul className="space-y-2">
              {section.links.map(l => <li key={l}><a href="#" className="text-white/40 hover:text-white/70 text-sm transition-colors">{l}</a></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-3">
        <p className="text-white/30 text-xs">© {new Date().getFullYear()} RL Platform. Open-source. MIT License.</p>
        <p className="text-white/30 text-xs">Built with ❤️ using Next.js + Flask + Claude AI</p>
      </div>
    </footer>
  )
}

// ── 21. Keyboard Easter Egg (#30) ──────────────────────────────────────────
function KonamiEasterEgg() {
  const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']
  const seq = useRef<string[]>([])
  const [triggered, setTriggered] = useState(false)
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      seq.current = [...seq.current, e.key].slice(-10)
      if (JSON.stringify(seq.current) === JSON.stringify(KONAMI)) {
        setTriggered(true); setTimeout(() => setTriggered(false), 4000)
      }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [])
  return (
    <AnimatePresence>
      {triggered && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-navy-950/90 flex flex-col items-center justify-center pointer-events-none">
          <motion.div initial={{ scale: 0.3, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200 }}
            className="text-center">
            <div className="text-8xl mb-6">🚀</div>
            <div className="text-4xl font-black text-gradient-brand mb-2">CHEAT CODE UNLOCKED!</div>
            <div className="text-white/60">All returns now have 100% recovery rate 😎</div>
            <div className="text-white/30 text-sm mt-2">↑↑↓↓←→←→BA</div>
          </motion.div>
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: 30 }).map((_, i) => (
              <motion.div key={i} initial={{ y: -100, x: Math.random() * window.innerWidth, opacity: 1 }}
                animate={{ y: window.innerHeight + 100, opacity: 0 }}
                transition={{ duration: 2 + Math.random() * 2, delay: Math.random() * 1 }}
                className="absolute text-2xl">{['📦','💰','♻️','🤖','⚡'][Math.floor(Math.random() * 5)]}</motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ── 22. Hero Section (#1 + #2 + #5 + #25) ─────────────────────────────────
function HeroSection() {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 500], [0, -100])
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-grid-pattern">
      <ParticleCanvas />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-navy-950/20 to-navy-950" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 pt-24 pb-16 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div style={{ y }}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-brand-500/20 border border-brand-500/40 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
            <span className="text-brand-400 text-xs font-semibold">AI-Powered Reverse Logistics Platform</span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-black leading-tight">
            <span className="text-white">Turn Returns</span><br />
            <span className="text-gradient-brand">Into Revenue</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="text-white/60 text-xl mt-5 leading-relaxed">
            8-step OSCM AI engine classifies damage, estimates salvage value, routes returns, and maximizes recovery — in under 2 minutes.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="flex gap-4 mt-8 flex-wrap">
            <Link href="/register" className="btn-brand flex items-center gap-2 text-base px-8 py-4 animate-glow-pulse">
              🚀 Get Started Free
            </Link>
            <a href="#demo" className="btn-outline flex items-center gap-2 text-base px-8 py-4">
              ▶ Watch Demo
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
            className="flex gap-6 mt-8 text-sm text-white/40">
            <span>✓ SQLite — zero setup</span>
            <span>✓ 100% free stack</span>
            <span>✓ Open source</span>
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, type: 'spring' }}
          className="flex justify-center items-center">
          <GlobeViz />
        </motion.div>
      </div>
    </section>
  )
}

// ── MAIN PAGE ──────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <main className="bg-navy-950">
      <Navbar />
      <KonamiEasterEgg />
      <FloatingChat />
      <StickyCtaBar />
      <HeroSection />
      <KpiBar />
      <AiDemoSplit />
      <FeatureCards />
      <StepThrough />
      <SankeyFlow />
      <section className="section-padding max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Recovery Metrics</span>
            <h2 className="text-3xl font-black text-white mt-2 mb-4">Industry-beating recovery rates</h2>
            <p className="text-white/50 leading-relaxed">Our AI optimization delivers a 73% average recovery rate — 21 percentage points above the industry average of 52%.</p>
          </div>
          <Speedometer />
        </div>
      </section>
      <BeforeAfterSlider />
      <BarChartRace />
      <FeatureHeatmap />
      <DashboardPreview />
      <NotificationFeed />
      <LogosMarquee />
      <TestimonialsCarousel />
      <Pricing />
      <EmailCapture />
      <Footer />
    </main>
  )
}
