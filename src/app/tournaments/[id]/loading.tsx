import React from 'react'

export default function Loading() {
    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans animate-pulse">
            {/* Hero Banner Skeleton */}
            <div className="relative border-b border-[#2a2a2a] bg-[#111] overflow-hidden flex flex-col justify-end" style={{ minHeight: '340px' }}>
                <div className="relative max-w-6xl mx-auto w-full px-6 py-12">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                        <div className="space-y-4 w-full md:max-w-xl">
                            <div className="flex gap-3">
                                <div className="h-6 w-20 bg-white/5 rounded-full border border-white/10" />
                                <div className="h-6 w-24 bg-white/5 rounded-full border border-white/10" />
                            </div>
                            <div className="h-12 bg-white/10 rounded-xl w-3/4" />
                            <div className="h-4 bg-white/5 rounded-lg w-full" />
                            <div className="h-4 bg-white/5 rounded-lg w-5/6" />
                        </div>
                        <div className="bg-[#1a1a1a]/80 border border-[#333] rounded-2xl p-6 min-w-[200px] w-full md:w-auto h-32 flex flex-col justify-center items-center gap-2">
                            <div className="h-8 w-16 bg-white/10 rounded-lg" />
                            <div className="h-4 w-24 bg-white/5 rounded" />
                            <div className="w-full bg-[#2a2a2a] rounded-full h-1.5 mt-2" />
                        </div>
                    </div>
                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4 h-20 flex flex-col justify-between">
                                <div className="h-3 w-16 bg-white/5 rounded" />
                                <div className="h-5 w-24 bg-white/10 rounded" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Skeletons */}
            <div className="max-w-6xl mx-auto px-6 py-10">
                <div className="grid md:grid-cols-5 gap-8 mt-4">
                    {/* Left Form Skeleton */}
                    <div className="md:col-span-3 bg-[#111]/80 border border-white/10 rounded-3xl p-6 md:p-8 space-y-6 h-[500px]">
                        <div className="flex justify-between items-center">
                            <div className="space-y-2">
                                <div className="h-8 w-48 bg-white/10 rounded-xl" />
                                <div className="h-4 w-32 bg-white/5 rounded" />
                            </div>
                            <div className="h-10 w-24 bg-white/5 rounded-xl border border-white/10" />
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="h-24 bg-black/50 border border-white/5 rounded-2xl" />
                            <div className="h-24 bg-black/50 border border-white/5 rounded-2xl" />
                        </div>
                        <div className="space-y-4">
                            <div className="h-4 w-24 bg-white/5 rounded" />
                            <div className="h-12 bg-black/40 border border-white/10 rounded-xl" />
                        </div>
                        <div className="space-y-4">
                            <div className="h-4 w-36 bg-white/5 rounded" />
                            <div className="h-12 bg-black/40 border border-white/10 rounded-xl" />
                        </div>
                    </div>

                    {/* Right Registered Teams Skeleton */}
                    <div className="md:col-span-2 bg-[#111]/80 border border-white/10 rounded-3xl overflow-hidden h-[500px]">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
                            <div className="h-6 w-36 bg-white/10 rounded" />
                            <div className="h-8 w-16 bg-white/5 rounded-lg border border-white/10" />
                        </div>
                        <div className="p-5 space-y-4">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="flex items-center gap-4 py-2">
                                    <div className="h-4 w-4 bg-white/5 rounded" />
                                    <div className="w-10 h-10 rounded-xl bg-white/10" />
                                    <div className="h-4 w-32 bg-white/10 rounded" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
