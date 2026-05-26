'use client';

import { useSyncExternalStore } from 'react';
import { Search, Terminal } from 'lucide-react';

interface HeaderProps {
    search: string;
    onSearchChange: (v: string) => void;
}

function subscribeClock(cb: () => void) {
    const id = setInterval(cb, 1000);
    return () => clearInterval(id);
}
function getClockSnapshot() {
    return Math.floor(Date.now() / 1000);
}
function getClockServerSnapshot() {
    return 0;
}

export function Header({ search, onSearchChange }: HeaderProps) {
    const tick = useSyncExternalStore(subscribeClock, getClockSnapshot, getClockServerSnapshot);
    const now = tick ? new Date(tick * 1000) : null;

    const timeStr = now
        ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
        : '--:--:--';
    const dateStr = now
        ? now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
        : '';

    return (
        <div className="mb-6">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-[#5149E5] to-[#8B5CF6] text-white shadow-lg shadow-[#5149E5]/30">
                        <Terminal size={20} />
                    </div>
                    <div>
                        <div className="flex items-baseline gap-3">
                            <span className="text-2xl font-light text-white tabular-nums">{timeStr}</span>
                            <span className="text-xs text-[#A0A0B0]">{dateStr}</span>
                        </div>
                        <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Focus Mode Active
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap">

                    <div className="relative flex items-center">
                        <Search size={16} className="absolute left-3 text-[#A0A0B0]" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search notes, links, focus..."
                            className="pl-10 pr-4 py-2 text-sm bg-[#0B1020] border border-[#1F2235] rounded-lg focus:outline-none focus:border-[#5049e5] focus:ring-1 focus:ring-[#5049e5]/50 text-white placeholder-[#A0A0B0] w-64"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
