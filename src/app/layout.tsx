import type { Metadata } from 'next'
import { Inter, Orbitron, Rajdhani, Share_Tech_Mono } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/navbar'
import { cn } from '@/lib/utils'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const orbitron = Orbitron({ subsets: ['latin'], weight: ['400', '700', '900'], variable: '--font-orbitron' })
const rajdhani = Rajdhani({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-rajdhani' })
const shareTechMono = Share_Tech_Mono({ subsets: ['latin'], weight: ['400'], variable: '--font-share-tech' })

export const metadata: Metadata = {
  title: 'Battle Mania — Unleash the Power, Dominate the Field',
  description: 'Enter the ultimate battleground. Play tournaments, win prize pools.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={cn(inter.className, orbitron.variable, rajdhani.variable, shareTechMono.variable, "min-h-screen bg-background font-sans antialiased relative")}>
        <Navbar />
        <main className="relative z-10 pt-16">
          {children}
        </main>
      </body>
    </html>
  )
}
