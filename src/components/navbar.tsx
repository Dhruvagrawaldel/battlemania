'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserNav } from './user-nav'
import { WalletModal } from './wallet-modal'
import { Wallet, Coins, User, Menu, X } from 'lucide-react'
import { getWalletBalance } from '@/lib/wallet-actions'
import { createClient } from '@/lib/supabase/client'

export function Navbar() {
    const [isWalletOpen, setIsWalletOpen] = useState(false)
    const [balance, setBalance] = useState(0)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const pathname = usePathname()

    const loadBalance = async () => {
        const result = await getWalletBalance()
        if (result.data) setBalance(result.data.balance)
    }

    useEffect(() => {
        const supabase = createClient()
        
        // Initial Check
        const checkAuth = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setIsAuthenticated(!!user)
            if (user) loadBalance()
        }
        checkAuth()

        // Real-time Auth Listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
            setIsAuthenticated(!!session?.user)
            if (session?.user) {
                loadBalance()
            } else {
                setBalance(0)
            }
        })

        const channel = supabase
            .channel('navbar-balance')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'user_wallets' }, () => loadBalance())
            .on('postgres_changes', { event: '*', schema: 'public', table: 'wallet_transactions' }, () => loadBalance())
            .subscribe()

        return () => {
            subscription.unsubscribe()
            supabase.removeChannel(channel)
        }
    }, [])

    const handleLogout = async () => {
        const supabase = createClient()
        await supabase.auth.signOut()
        window.location.href = '/login'
    }



    const handleWalletClose = () => {
        setIsWalletOpen(false)
        loadBalance()
    }

    const navLinks = [
        { href: '/', label: 'Home' },
        { href: '/tournaments', label: 'Tournaments' },
        { href: '/leaderboard', label: 'Leaderboard' },
    ]

    return (
        <>
            <header className="fixed top-0 left-0 right-0 z-[100] bg-[#0d0d0dcc] backdrop-blur-xl border-b border-white/5">
                <div className="container mx-auto px-6 h-[64px] flex items-center justify-between">

                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-1.5 select-none">
                        <span className="text-white font-black text-xl tracking-tight" style={{ fontFamily: 'Inter, sans-serif' }}>
                            Battle
                        </span>
                        <span
                            className="text-[#ff6b00] font-black text-xl tracking-tight"
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                textShadow: '0 0 20px rgba(255,107,0,0.7)',
                            }}
                        >
                            Mania
                        </span>
                    </Link>

                    {/* Navigation */}
                    <nav className="hidden md:flex items-center gap-1">
                        {navLinks.map((link: any) => {
                            const isActive = pathname === link.href
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`relative px-5 py-1.5 text-sm font-semibold transition-all duration-200 rounded-sm
                                        ${isActive
                                            ? 'text-white'
                                            : 'text-gray-400 hover:text-white'
                                        }`}
                                >
                                    {link.label}
                                    {isActive && (
                                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#ff6b00]" />
                                    )}
                                </Link>
                            )
                        })}
                    </nav>

                    {/* Right Side */}
                    <div className="flex items-center gap-3">
                        {isAuthenticated && (
                            <>
                                <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
                                    <Coins className="w-4 h-4 text-[#ff6b00]" />
                                    <span className="text-sm font-bold text-white">₹{balance.toFixed(0)}</span>
                                </div>
                                <Link
                                    href="/wallet"
                                    className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 text-white text-sm font-semibold rounded-full hover:bg-white/10 transition-all"
                                >
                                    <Wallet className="w-4 h-4" />
                                    <span>Wallet</span>
                                </Link>
                            </>
                        )}

                        {/* Profile & Logout / Login Buttons */}
                        {isAuthenticated ? (
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/profile"
                                    className="flex items-center gap-2 px-5 py-2 bg-[#ff6b00] hover:bg-[#ff8c00] text-white text-sm font-bold rounded-full transition-all duration-200 shadow-lg hover:shadow-[0_0_20px_rgba(255,107,0,0.5)]"
                                >
                                    <User className="w-4 h-4" />
                                    Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="px-5 py-2 bg-transparent border border-red-500 text-red-500 hover:bg-red-500 hover:text-white text-sm font-bold rounded-full transition-all duration-200"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="flex items-center gap-2 px-5 py-2 bg-[#ff6b00] hover:bg-[#ff8c00] text-white text-sm font-bold rounded-full transition-all duration-200 shadow-lg hover:shadow-[0_0_20px_rgba(255,107,0,0.5)]"
                            >
                                <User className="w-4 h-4" />
                                Login
                            </Link>
                        )}
                        {/* Mobile Menu Toggle */}
                        <button 
                            className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu Panel */}
                {isMobileMenuOpen && (
                    <div className="md:hidden bg-[#0a0a0a] border-b border-white/5 px-6 py-4 space-y-4">
                        <nav className="flex flex-col gap-2">
                            {navLinks.map((link: any) => {
                                const isActive = pathname === link.href
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={`px-4 py-3 text-sm font-semibold rounded-lg transition-all
                                            ${isActive
                                                ? 'bg-white/10 text-white'
                                                : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                            }`}
                                    >
                                        {link.label}
                                    </Link>
                                )
                            })}
                        </nav>
                        
                        {isAuthenticated && (
                            <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
                                <div className="flex items-center justify-between px-4 py-3 bg-white/5 rounded-lg border border-white/10">
                                    <div className="flex items-center gap-2">
                                        <Coins className="w-4 h-4 text-[#ff6b00]" />
                                        <span className="text-sm font-bold text-gray-300">Balance</span>
                                    </div>
                                    <span className="text-sm font-bold text-white">₹{balance.toFixed(0)}</span>
                                </div>
                                <button
                                    onClick={() => {
                                        setIsMobileMenuOpen(false)
                                        setIsWalletOpen(true)
                                    }}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-white/5 border border-white/10 text-white text-sm font-semibold rounded-lg hover:bg-white/10 transition-all"
                                >
                                    <Wallet className="w-4 h-4" />
                                    <span>Open Wallet</span>
                                </button>
                            </div>
                        )}
                        
                        <div className="pt-4 border-t border-white/10">
                            {isAuthenticated ? (
                                <div className="flex flex-col gap-3">
                                    <Link
                                        href="/profile"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="flex items-center justify-center gap-2 px-5 py-3 bg-[#ff6b00] hover:bg-[#ff8c00] text-white text-sm font-bold rounded-lg transition-all"
                                    >
                                        <User className="w-4 h-4" />
                                        Profile
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full px-5 py-3 bg-transparent border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white text-sm font-bold rounded-lg transition-all"
                                    >
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center justify-center gap-2 px-5 py-3 bg-[#ff6b00] hover:bg-[#ff8c00] text-white text-sm font-bold rounded-lg transition-all shadow-lg"
                                >
                                    <User className="w-4 h-4" />
                                    Login
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </header>

            <WalletModal isOpen={isWalletOpen} onClose={handleWalletClose} />
        </>
    )
}
