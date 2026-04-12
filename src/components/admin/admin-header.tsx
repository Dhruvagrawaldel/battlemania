'use client'

import { Bell, Search, User } from 'lucide-react'

export function AdminHeader() {
    return (
        <header className="h-20 bg-[#1a1a1a] border-b border-[#2a2a2a] flex items-center justify-between px-6 sticky top-0 z-40">
            {/* Search Bar */}
            <div className="flex-1 max-w-xl">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search users, matches, transactions..."
                        className="w-full pl-10 pr-4 py-2 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white placeholder-gray-500 focus:border-[#ff5722] focus:outline-none"
                    />
                </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4 ml-6">
                {/* Notifications */}
                <button className="relative p-2 hover:bg-[#2a2a2a] rounded-lg transition-colors">
                    <Bell className="w-5 h-5 text-gray-400" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-[#ff5722] rounded-full"></span>
                </button>

                {/* Admin Profile */}
                <div className="flex items-center gap-3 px-3 py-2 bg-[#2a2a2a] rounded-lg cursor-pointer hover:bg-[#3a3a3a] transition-colors">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                    </div>
                    <div className="hidden md:block">
                        <p className="text-sm font-bold text-white">Admin</p>
                        <p className="text-xs text-gray-400">Super Admin</p>
                    </div>
                </div>
            </div>
        </header>
    )
}
