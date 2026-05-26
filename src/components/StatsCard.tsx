'use client';

import { Activity, CheckCircle2, FileText, Link2, Target } from 'lucide-react';
import type { ReactNode } from 'react';
import { DashboardCard } from './DashboardCard';

interface StatsProps {
    focusTotal: number;
    focusDone: number;
    notes: number;
    links: number;
    snippets: number;
    streakData: Record<string, { focus: number; pomodoro: number }>;
}

interface Stat {
    label: string;
    value: ReactNode;
    icon: ReactNode;
    color: string;
}

function formatDateKey(d: Date) {
    return d.toISOString().slice(0, 10);
}

export function StatsCard({ focusTotal, focusDone, notes, links, snippets, streakData }: StatsProps) {
    const pct = focusTotal ? Math.round((focusDone / focusTotal) * 100) : 0;
    const totalFlowToday = streakData[formatDateKey(new Date())];
    const todayScore = (totalFlowToday?.focus ?? 0) + (totalFlowToday?.pomodoro ?? 0);

    const stats: Stat[] = [
        {
            label: 'Focus done',
            value: `${focusDone}/${focusTotal}`,
            icon: <CheckCircle2 size={14} />,
            color: '#5149E5',
        },
        {
            label: 'Completion',
            value: `${pct}%`,
            icon: <Target size={14} />,
            color: '#8B5CF6',
        },
        {
            label: 'Notes',
            value: notes,
            icon: <FileText size={14} />,
            color: '#F59E0B',
        },
        {
            label: 'Links',
            value: links,
            icon: <Link2 size={14} />,
            color: '#06B6D4',
        },
        {
            label: 'Snippets',
            value: snippets,
            icon: <Activity size={14} />,
            color: '#10B981',
        },
        {
            label: 'Flow today',
            value: todayScore,
            icon: <Activity size={14} />,
            color: '#22C55E',
        },
    ];

    const days = Array.from({ length: 28 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (27 - i));
        const key = formatDateKey(date);
        const day = streakData[key];
        const score = (day?.focus ?? 0) + (day?.pomodoro ?? 0);
        return { key, score };
    });

    const max = Math.max(1, ...days.map((d) => d.score));
    const colorFor = (score: number) => {
        if (score <= 0) return '#1F2937';
        const intensity = score / max;
        if (intensity < 0.34) return '#14532D';
        if (intensity < 0.67) return '#16A34A';
        return '#22C55E';
    };

    return (
        <DashboardCard title="Quick Stats" icon={<Activity size={14} />} accent="#8B5CF6">
            <div className="grid grid-cols-2 gap-2 mb-3">
                {stats.map((s) => (
                    <div
                        key={s.label}
                        className="rounded-lg border border-[#1F2235] bg-[#0B1020]/60 px-3 py-2 flex items-center gap-2"
                    >
                        <span
                            className="flex items-center justify-center w-7 h-7 rounded-md shrink-0"
                            style={{ backgroundColor: `${s.color}22`, color: s.color }}
                        >
                            {s.icon}
                        </span>
                        <div className="flex flex-col min-w-0">
                            <span className="text-[10px] uppercase tracking-wide text-[#6A6A78] truncate">
                                {s.label}
                            </span>
                            <span className="text-sm font-semibold text-white tabular-nums">
                                {s.value}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
            <div className="rounded-lg border border-[#1F2235] bg-[#0B1020]/60 p-3">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-wide text-[#6A6A78]">
                        Flow streak (last 28 days)
                    </span>
                </div>
                <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}>
                    {days.map((d) => (
                        <div
                            key={d.key}
                            title={`${d.key}: ${d.score}`}
                            className="w-3 h-3 rounded-[3px] border border-[#0f172a]"
                            style={{ backgroundColor: colorFor(d.score) }}
                        />
                    ))}
                </div>
            </div>
        </DashboardCard>
    );
}
