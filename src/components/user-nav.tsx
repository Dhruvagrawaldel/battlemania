'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { User, AuthChangeEvent, Session } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { User as UserIcon, LogOut, ChevronDown, Wallet } from 'lucide-react'

export function UserNav() {
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<{ username?: string } | null>(null)
    const [isOpen, setIsOpen] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
            if (user) {
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single()
                setProfile(profileData)
            }
        }
        getUser()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
            setUser(session?.user ?? null)
        })

        return () => subscription.unsubscribe()
    }, [supabase])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.refresh()
        router.push('/')
    }

    if (!user) {
        return (
            <Link href="/login" className="px-5 py-2 rounded-full bg-[#ff5722] hover:bg-[#ff6b3d] text-white text-xs font-black uppercase italic tracking-widest transition-all shadow-[0_0_20px_rgba(255,87,34,0.2)] hover:shadow-[0_0_25px_rgba(255,87,34,0.4)] hover:scale-105 active:scale-95">
                Login
            </Link>
        )
    }

    return (
        <div className="relative">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 p-1.5 rounded-full bg-white/5 border border-white/10 hover:border-[#ff5722]/50 transition-all group"
            >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff8a65] flex items-center justify-center border border-white/20 shadow-lg group-hover:scale-110 transition-transform">
                    <UserIcon className="w-4 h-4 text-white" />
                </div>
                <div className="hidden md:block text-left pr-2">
                    <p className="text-[10px] font-black italic tracking-tighter text-[#ff5722] uppercase leading-none">Profile</p>
                    <p className="text-xs font-bold text-white leading-none mt-1 truncate max-w-[100px]">{profile?.username || user.email?.split('@')[0]}</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-3 w-56 rounded-2xl bg-[#1a1a1a] border border-[#2a2a2a] shadow-2xl z-50 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                        <div className="px-4 py-3 border-b border-[#2a2a2a]">
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Signed in as</p>
                            <p className="text-sm font-bold text-white truncate italic">{user.email}</p>
                        </div>
                        
                        <div className="p-1">
                            <Link 
                                href="/profile" 
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-400 hover:text-white hover:bg-white/5 transition-all group"
                            >
                                <UserIcon className="w-4 h-4 group-hover:text-[#ff5722] transition-colors" />
                                My Dashboard
                            </Link>
                            <Link 
                                href="/wallet" 
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-400 hover:text-white hover:bg-white/5 transition-all group"
                            >
                                <Wallet className="w-4 h-4 group-hover:text-[#ff5722] transition-colors" />
                                My Wallet
                            </Link>
                        </div>

                        <div className="p-1 border-t border-[#2a2a2a]">
                            <button
                                onClick={handleSignOut}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500/70 hover:text-red-500 hover:bg-red-500/5 transition-all group"
                            >
                                <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                Sign Out
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

