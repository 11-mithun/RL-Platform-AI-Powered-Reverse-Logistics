import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'RL Platform — AI-Powered Reverse Logistics',
  description: 'Intelligent return management powered by AI. Maximize recovery value, minimize losses.',
  keywords: 'reverse logistics, returns management, AI, e-commerce, supply chain',
  openGraph: {
    title: 'RL Platform — AI-Powered Reverse Logistics',
    description: 'Turn returns into revenue with AI-powered decisions.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-navy-950 text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
