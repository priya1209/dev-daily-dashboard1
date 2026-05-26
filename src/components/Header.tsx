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
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-[#7ea8be] to-[#b8a9c9] text-[#0d1b2a] shadow-lg shadow-[#7ea8be]/30">
                        <Terminal size={20} />
                    </div>
                    <div>
                        <div className="flex items-baseline gap-3">
                            <span className="text-2xl font-light text-[#e0e1dd] tabular-nums">{timeStr}</span>
                            <span className="text-xs text-[#778da9]">{dateStr}</span>
                        </div>
                        <span className="text-xs text-[#9bc1a3] font-medium flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#9bc1a3] animate-pulse" />
                            Focus Mode Active
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap">

                    <div className="relative flex items-center">
                        <Search size={16} className="absolute left-3 text-[#778da9]" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search notes, links, focus..."
                            className="pl-10 pr-4 py-2 text-sm bg-[#1b263b] border border-[#415a77] rounded-lg focus:outline-none focus:border-[#778da9] focus:ring-1 focus:ring-[#778da9]/50 text-[#e0e1dd] placeholder-[#778da9] w-64"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
