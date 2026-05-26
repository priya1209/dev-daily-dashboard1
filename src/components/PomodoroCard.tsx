'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Bell, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { DashboardCard } from './DashboardCard';

type Mode = 'focus' | 'break';

const DURATIONS: Record<Mode, number> = {
    focus: 25 * 60,
    break: 5 * 60,
};

const permissionListeners = new Set<() => void>();

function subscribePermission(listener: () => void) {
    permissionListeners.add(listener);
    return () => permissionListeners.delete(listener);
}

function emitPermissionChange() {
    permissionListeners.forEach((listener) => listener());
}

function getPermissionSnapshot(): NotificationPermission {
    if (typeof window !== 'undefined' && 'Notification' in window) {
        return Notification.permission;
    }
    return 'default';
}

function getPermissionServerSnapshot(): NotificationPermission {
    return 'default';
}

interface PomodoroCardProps {
    onFocusSessionComplete?: () => void;
}

export function PomodoroCard({ onFocusSessionComplete }: PomodoroCardProps) {
    const [mode, setMode] = useState<Mode>('focus');
    const [running, setRunning] = useState(false);
    const [remaining, setRemaining] = useState<number>(DURATIONS.focus);
    const [sessions, setSessions] = useState(0);
    const notificationPermission = useSyncExternalStore(
        subscribePermission,
        getPermissionSnapshot,
        getPermissionServerSnapshot,
    );
    const ref = useRef<ReturnType<typeof setInterval> | null>(null);

    const requestPermission = async () => {
        if (typeof window === 'undefined' || !('Notification' in window)) return;
        await Notification.requestPermission();
        emitPermissionChange();
    };

    useEffect(() => {
        if (!running) {
            if (ref.current) clearInterval(ref.current);
            return;
        }
        ref.current = setInterval(() => {
            setRemaining((r) => {
                if (r <= 1) {
                    if (mode === 'focus') {
                        setSessions((s) => s + 1);
                        onFocusSessionComplete?.();
                        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                            new Notification('Focus session complete', { body: 'Time for short break.' });
                        }
                        setMode('break');
                        setRunning(false);
                        return DURATIONS.break;
                    }
                    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                        new Notification('Break complete', { body: 'Ready for next focus session.' });
                    }
                    setMode('focus');
                    setRunning(false);
                    return DURATIONS.focus;
                }
                return r - 1;
            });
        }, 1000);
        return () => {
            if (ref.current) clearInterval(ref.current);
        };
    }, [running, mode, onFocusSessionComplete]);

    const reset = () => {
        setRunning(false);
        setRemaining(DURATIONS[mode]);
    };

    const switchMode = (m: Mode) => {
        setMode(m);
        setRemaining(DURATIONS[m]);
        setRunning(false);
    };

    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    const total = DURATIONS[mode];
    const pct = ((total - remaining) / total) * 100;
    const accent = mode === 'focus' ? '#c38d94' : '#9bc1a3';

    return (
        <DashboardCard title="Pomodoro" icon={<Timer size={14} />} accent={accent}>
            <div className="flex flex-col items-center gap-3">
                <div className="w-full flex justify-end">
                    <button
                        onClick={requestPermission}
                        disabled={notificationPermission === 'granted'}
                        className={`text-[10px] px-2 py-1 rounded border flex items-center gap-1 ${notificationPermission === 'granted'
                                ? 'border-[#9bc1a3]/50 text-[#cfe0d2] bg-[#9bc1a3]/10 cursor-default'
                                : 'border-[#415a77] text-[#778da9] hover:text-[#e0e1dd]'
                            }`}
                    >
                        <Bell size={11} />
                        {notificationPermission === 'granted' ? 'Notifications on' : 'Enable notifications'}
                    </button>
                </div>
                <div
                    className={`flex gap-1 rounded-lg p-0.5 text-[11px] border ${mode === 'focus'
                            ? 'bg-[#c38d94]/10 border-[#c38d94]/45'
                            : 'bg-[#9bc1a3]/10 border-[#9bc1a3]/45'
                        }`}
                >
                    <button
                        onClick={() => switchMode('focus')}
                        className={`px-3 py-1 rounded transition-colors ${mode === 'focus' ? 'bg-[#c38d94]/18 text-[#e7c9cd]' : 'text-[#778da9] hover:text-[#e0e1dd]'}`}
                    >
                        Focus
                    </button>
                    <button
                        onClick={() => switchMode('break')}
                        className={`px-3 py-1 rounded transition-colors ${mode === 'break' ? 'bg-[#9bc1a3]/18 text-[#cfe0d2]' : 'text-[#778da9] hover:text-[#e0e1dd]'}`}
                    >
                        Break
                    </button>
                </div>

                <div className="text-4xl font-light tabular-nums text-[#e0e1dd] tracking-wider">
                    {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </div>

                <div className="w-full h-1 bg-[#415a77] rounded-full overflow-hidden">
                    <div
                        className="h-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: accent }}
                    />
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => setRunning((r) => !r)}
                        className="flex items-center gap-1 bg-gradient-to-r from-[#415a77] to-[#778da9] text-[#e0e1dd] px-3 py-1.5 rounded text-xs font-medium"
                    >
                        {running ? <Pause size={12} /> : <Play size={12} />}
                        {running ? 'Pause' : 'Start'}
                    </button>
                    <button
                        onClick={reset}
                        className="flex items-center gap-1 bg-[#415a77] text-[#e0e1dd] px-3 py-1.5 rounded text-xs"
                    >
                        <RotateCcw size={12} /> Reset
                    </button>
                </div>

                <span className="text-[10px] text-[#778da9] uppercase tracking-wider">
                    Completed sessions: {sessions}
                </span>
            </div>
        </DashboardCard>
    );
}
