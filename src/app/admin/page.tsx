import { AdminLayout } from '@/components/admin/admin-layout'
import { Users, UserCheck, Gamepad2, DollarSign, TrendingUp, TrendingDown } from 'lucide-react'
import { TopPlayers } from '@/components/admin/top-players'
import { getTopPlayers, getPlayerStats } from '@/lib/admin-player-actions'

export default async function AdminDashboard() {
    // Fetch top players data
    const topPlayers = await getTopPlayers(10, 'balance')
    const playerStats = await getPlayerStats()
    // Mock data - will be replaced with real API calls
    const stats = [
        {
            name: 'Total Users',
            value: '12,543',
            change: '+12.5%',
            trend: 'up',
            icon: Users,
            color: 'from-blue-500 to-blue-600'
        },
        {
            name: 'Active Users (Live)',
            value: '1,234',
            change: 'Real-time',
            trend: 'neutral',
            icon: UserCheck,
            color: 'from-green-500 to-green-600'
        },
        {
            name: 'Total Matches',
            value: '3,456',
            change: '+8.2%',
            trend: 'up',
            icon: Gamepad2,
            color: 'from-purple-500 to-purple-600'
        },
        {
            name: 'Total Revenue',
            value: '₹2,45,890',
            change: '+15.3%',
            trend: 'up',
            icon: DollarSign,
            color: 'from-[#ff5722] to-[#ff6b3d]'
        },
    ]

    const liveUsers = [
        { id: 1, username: 'ProGamer123', activity: 'Playing', game: 'BGMI', location: 'Mumbai', duration: '45m', status: 'playing' },
        { id: 2, username: 'eSportsKing', activity: 'Browsing', game: '-', location: 'Delhi', duration: '12m', status: 'idle' },
        { id: 3, username: 'NinjaWarrior', activity: 'Playing', game: 'Free Fire', location: 'Bangalore', duration: '1h 23m', status: 'playing' },
        { id: 4, username: 'GamerGirl99', activity: 'Playing', game: 'BGMI', location: 'Pune', duration: '34m', status: 'playing' },
        { id: 5, username: 'CyberNinja', activity: 'Idle', game: '-', location: 'Chennai', duration: '5m', status: 'idle' },
    ]

    const recentActivity = [
        { id: 1, action: 'New match created', user: 'Admin', time: '2 minutes ago', type: 'match' },
        { id: 2, action: 'Payment approved', user: 'Admin', time: '5 minutes ago', type: 'payment' },
        { id: 3, action: 'User banned', user: 'Moderator', time: '15 minutes ago', type: 'user' },
        { id: 4, action: 'Winner announced', user: 'Admin', time: '1 hour ago', type: 'winner' },
        { id: 5, action: 'Tournament started', user: 'System', time: '2 hours ago', type: 'tournament' },
    ]

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-black text-white mb-2">Dashboard Overview</h1>
                    <p className="text-gray-400">Welcome back! Here's what's happening today.</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat) => {
                        const Icon = stat.icon
                        return (
                            <div
                                key={stat.name}
                                className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 hover:border-[#ff5722]/50 transition-all"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    {stat.trend === 'up' && (
                                        <div className="flex items-center gap-1 text-green-500 text-sm font-bold">
                                            <TrendingUp className="w-4 h-4" />
                                            {stat.change}
                                        </div>
                                    )}
                                    {stat.trend === 'down' && (
                                        <div className="flex items-center gap-1 text-red-500 text-sm font-bold">
                                            <TrendingDown className="w-4 h-4" />
                                            {stat.change}
                                        </div>
                                    )}
                                    {stat.trend === 'neutral' && (
                                        <div className="flex items-center gap-1">
                                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                            <span className="text-xs text-gray-400">{stat.change}</span>
                                        </div>
                                    )}
                                </div>
                                <h3 className="text-2xl font-black text-white mb-1">{stat.value}</h3>
                                <p className="text-sm text-gray-400">{stat.name}</p>
                            </div>
                        )
                    })}
                </div>

                {/* Top Players Section */}
                <TopPlayers initialPlayers={topPlayers} stats={playerStats} />

                {/* Live Users & Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Live Users Monitor */}
                    <div className="lg:col-span-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-black text-white">Live Users Monitor</h2>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                <span className="text-sm text-gray-400">Auto-refresh</span>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-[#2a2a2a]">
                                        <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">User</th>
                                        <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Activity</th>
                                        <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Game</th>
                                        <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Location</th>
                                        <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Duration</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {liveUsers.map((user) => (
                                        <tr key={user.id} className="border-b border-[#2a2a2a]/50 hover:bg-[#2a2a2a]/30 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center text-white text-xs font-bold">
                                                        {user.username[0]}
                                                    </div>
                                                    <span className="text-sm font-bold text-white">{user.username}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className={`inline-flex items-center gap-2 px-2 py-1 rounded-full text-xs font-bold ${user.status === 'playing'
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : 'bg-yellow-500/20 text-yellow-400'
                                                    }`}>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                                    {user.activity}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-400">{user.game}</td>
                                            <td className="py-3 px-4 text-sm text-gray-400">{user.location}</td>
                                            <td className="py-3 px-4 text-sm text-gray-400">{user.duration}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Recent Activity Feed */}
                    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6">
                        <h2 className="text-xl font-black text-white mb-6">Recent Activity</h2>
                        <div className="space-y-4">
                            {recentActivity.map((activity) => (
                                <div key={activity.id} className="flex gap-3">
                                    <div className="w-2 h-2 mt-2 rounded-full bg-[#ff5722]"></div>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-white mb-1">{activity.action}</p>
                                        <p className="text-xs text-gray-400">by {activity.user} • {activity.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6">
                    <h2 className="text-xl font-black text-white mb-6">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <button className="p-4 bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] rounded-lg text-white font-bold hover:scale-105 transition-transform">
                            + Add New Match
                        </button>
                        <button className="p-4 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white font-bold hover:border-[#ff5722] transition-colors">
                            + Add Winner
                        </button>
                        <button className="p-4 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white font-bold hover:border-[#ff5722] transition-colors">
                            Update Featured Game
                        </button>
                        <button className="p-4 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white font-bold hover:border-[#ff5722] transition-colors">
                            View Pending Payments
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}
