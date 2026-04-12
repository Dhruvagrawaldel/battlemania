'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Gamepad2,
    Wallet,
    Users,
    Trophy,
    Star,
    Award,
    Calendar,
    ClipboardList,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight
} from 'lucide-react'

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Match Management', href: '/admin/matches', icon: Gamepad2 },
    { name: 'Payment Management', href: '/admin/payments', icon: Wallet },
    { name: 'User Management', href: '/admin/users', icon: Users },
    { name: 'Top Players', href: '/admin/top-players', icon: Trophy },
    { name: 'Last Winners', href: '/admin/winners', icon: Award },
    { name: 'Leaderboard Edits', href: '/admin/leaderboard', icon: Trophy },
    { name: 'Tournaments', href: '/admin/tournaments', icon: Calendar },
    { name: 'Registrations', href: '/admin/registrations', icon: ClipboardList },
]

export function AdminSidebar() {
    const pathname = usePathname()
    const [collapsed, setCollapsed] = useState(false)

    return (
        <aside className={`fixed left-0 top-0 h-screen bg-[#0d0d0d] border-r border-[#2a2a2a] transition-all duration-300 z-50 ${collapsed ? 'w-20' : 'w-64'
            }`}>
            <div className="flex flex-col h-full">
                {/* Logo */}
                <div className="h-20 flex items-center justify-between px-6 border-b border-[#2a2a2a]">
                    {!collapsed && (
                        <Link href="/admin" className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center font-black text-white text-xl shadow-lg">
                                B
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="text-lg font-black tracking-tight text-white">
                                    BATTLE
                                </span>
                                <span className="text-[8px] font-bold tracking-[0.2em] text-[#ff5722]">
                                    ADMIN
                                </span>
                            </div>
                        </Link>
                    )}
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="p-2 hover:bg-[#2a2a2a] rounded-lg transition-colors"
                    >
                        {collapsed ? (
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                        ) : (
                            <ChevronLeft className="w-5 h-5 text-gray-400" />
                        )}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-6 px-3">
                    <div className="space-y-1">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
                            const Icon = item.icon

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all group ${isActive
                                        ? 'bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white shadow-lg'
                                        : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-white'
                                        }`}
                                    title={collapsed ? item.name : ''}
                                >
                                    <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-[#ff5722]'
                                        }`} />
                                    {!collapsed && (
                                        <span className="font-bold text-sm truncate">
                                            {item.name}
                                        </span>
                                    )}
                                </Link>
                            )
                        })}
                    </div>
                </nav>

                {/* Logout */}
                <div className="p-3 border-t border-[#2a2a2a]">
                    <button className="flex items-center gap-3 px-3 py-3 rounded-lg text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all w-full group">
                        <LogOut className="w-5 h-5 flex-shrink-0" />
                        {!collapsed && (
                            <span className="font-bold text-sm">Logout</span>
                        )}
                    </button>
                </div>
            </div>
        </aside>
    )
}
