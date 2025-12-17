'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LiveTranscript } from '@/components/simulation/LiveTranscript'
import { CallControls } from '@/components/simulation/CallControls'
import { useRealtimeConnection } from '@/hooks/use-realtime-connection'
import { ArrowLeft, Wifi, AlertCircle } from 'lucide-react'

export default function SimulationCallPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [duration, setDuration] = useState(0)

    // Get prompt from URL or fallback
    const prompt = searchParams.get('prompt') || ''

    const {
        status,
        items,
        connect,
        disconnect,
        isMuted,
        toggleMute,
        error
    } = useRealtimeConnection({
        prompt,
        onDisconnect: () => {
            // Optional: handle automatic navigation or cleanup
        }
    })

    // Auto-connect on mount if prompt is present
    useEffect(() => {
        if (prompt && status === 'disconnected') {
            connect()
        }
    }, [prompt, status, connect])

    // Redirect if no prompt
    useEffect(() => {
        // Small delay to allow hydration
        if (!prompt) {
            const timer = setTimeout(() => {
                router.push('/dashboard/simulation')
            }, 100)
            return () => clearTimeout(timer)
        }
    }, [prompt, router])

    // Timer effect
    useEffect(() => {
        let interval: NodeJS.Timeout
        if (status === 'connected') {
            interval = setInterval(() => {
                setDuration(d => d + 1)
            }, 1000)
        }
        return () => clearInterval(interval)
    }, [status])

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    if (!prompt) return null

    return (
        <div className="fixed inset-0 z-50 flex flex-col h-screen text-white bg-[#0A0A0A]">
            {/* Header */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/20 backdrop-blur-md z-10">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild className="text-gray-400 hover:text-white">
                        <Link href="/dashboard/simulation/start">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-lg font-semibold tracking-tight">Live Simulation Call</h1>
                        <div className="flex items-center gap-2">
                            <span className="flex h-2 w-2 relative">
                                {(status === 'connected' || status === 'connecting') && (
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7AFF9B] opacity-75"></span>
                                )}
                                <span className={`relative inline-flex rounded-full h-2 w-2 ${status === 'connected' ? 'bg-[#7AFF9B]' :
                                    status === 'connecting' ? 'bg-yellow-500' :
                                        status === 'error' ? 'bg-red-500' : 'bg-gray-500'
                                    }`}></span>
                            </span>
                            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">
                                {status === 'connected' ? 'Live Session' :
                                    status === 'connecting' ? 'Connecting...' :
                                        status === 'error' ? 'Connection Error' : 'Session Ended'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="font-mono text-xl text-gray-300 tabular-nums">
                    {formatTime(duration)}
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-hidden relative flex flex-col max-w-5xl mx-auto w-full p-4 lg:p-8 gap-6">

                {/* Error State */}
                {error && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-sm backdrop-blur-md shadow-xl">
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Transcript Area */}
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between mb-2 px-1">
                        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Live Transcript</h2>
                        <div className="flex items-center gap-1.5 text-xs text-gray-600">
                            <Wifi className="w-3 h-3" />
                            <span>Voice VAD Active</span>
                        </div>
                    </div>

                    <LiveTranscript items={items} />
                </div>

                {/* Controls */}
                <div className="flex-none flex justify-center pb-8 pt-4">
                    <CallControls
                        status={status}
                        isMuted={isMuted}
                        onToggleMute={toggleMute}
                        onEndCall={disconnect}
                        onReconnect={connect}
                    />
                </div>
            </main>
        </div>
    )
}
