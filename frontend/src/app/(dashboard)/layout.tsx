'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/store'

const NAV = [
  { href: '/dashboard', icon: '📊', label: 'Dashboard' },
  { href: '/returns', icon: '📦', label: 'Returns' },
  { href: '/returns/submit', icon: '➕', label: 'Submit Return' },
  { href: '/returns/batch', icon: '📁', label: 'Batch Process' },
  { href: '/analytics', icon: '📈', label: 'Analytics' },
  { href: '/analytics/forecast', icon: '🔮', label: 'Forecast' },
  { href: '/analytics/scorecard', icon: '🏆', label: 'Scorecard' },
  { href: '/analytics/circular', icon: '♻️', label: 'Circular Eco' },
  { href: '/sla', icon: '⚡', label: 'SLA Manager' },
  { href: '/marketplace', icon: '🔧', label: 'Marketplace' },
  { href: '/integrations', icon: '🔌', label: 'Integrations' },
  { href: '/settings', icon: '⚙️', label: 'Settings' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, token, logout, init } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => { init() }, [])
  useEffect(() => {
    if (!token && !localStorage.getItem('rl_token')) router.push('/login')
  }, [token])

  return (
    <div className="flex h-screen bg-navy-950 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-56' : 'w-16'} flex-shrink-0 bg-navy-900 border-r border-white/10 flex flex-col transition-all duration-200`}>
        <div className="flex items-center gap-2 h-16 px-4 border-b border-white/10">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">RL</div>
          {sidebarOpen && <span className="font-bold text-white text-sm">RL Platform</span>}
          <button onClick={() => setSidebarOpen(o => !o)} className="ml-auto text-white/30 hover:text-white text-lg">{sidebarOpen ? '◀' : '▶'}</button>
        </div>
        <nav className="flex-1 py-3 overflow-y-auto">
          {NAV.map(n => (
            <Link key={n.href} href={n.href}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-all ${pathname === n.href ? 'bg-brand-500/20 text-brand-400 border-r-2 border-brand-400' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
              <span className="text-base flex-shrink-0">{n.icon}</span>
              {sidebarOpen && <span className="font-medium">{n.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10">
          {sidebarOpen ? (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-brand-500/30 flex items-center justify-center text-brand-400 font-bold text-xs">
                {user?.name?.[0] || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{user?.name || 'User'}</p>
                <p className="text-white/30 text-xs truncate">{user?.role}</p>
              </div>
              <button onClick={logout} className="text-white/30 hover:text-red-400 text-xs transition-colors">↩</button>
            </div>
          ) : (
            <button onClick={logout} className="w-full text-white/30 hover:text-red-400 text-lg transition-colors">↩</button>
          )}
        </div>
      </aside>
      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-navy-900/80 border-b border-white/10 backdrop-blur flex items-center px-6 gap-4 flex-shrink-0">
          <div className="flex-1">
            <h1 className="text-white font-semibold text-sm">
              {NAV.find(n => n.href === pathname)?.label || 'Dashboard'}
            </h1>
          </div>
          <Link href="/portal" className="text-white/40 hover:text-teal-400 text-xs transition-colors border border-white/10 rounded-lg px-3 py-1.5">Customer Portal</Link>
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400 text-xs">Live</span>
        </header>
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
