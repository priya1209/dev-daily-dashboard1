'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, FileText, Plus, Trash2 } from 'lucide-react';
import { DashboardCard } from './DashboardCard';

export interface Note {
    id: string;
    title: string;
    body: string;
    updatedAt: number;
}

interface Props {
    items: Note[];
    onChange: (items: Note[]) => void;
    filter: string;
}

function timeAgo(ts: number) {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return 'just now';
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
}

export function NotesCard({ items, onChange, filter }: Props) {
    const [activeId, setActiveId] = useState<string | null>(null);

    const sorted = useMemo(
        () => [...items].sort((a, b) => b.updatedAt - a.updatedAt),
        [items],
    );

    const filtered = filter
        ? sorted.filter(
              (n) =>
                  n.title.toLowerCase().includes(filter.toLowerCase()) ||
                  n.body.toLowerCase().includes(filter.toLowerCase()),
          )
        : sorted;

    const active = items.find((n) => n.id === activeId) ?? null;

    const addNote = () => {
        const n: Note = {
            id: crypto.randomUUID(),
            title: 'Untitled note',
            body: '',
            updatedAt: Date.now(),
        };
        onChange([n, ...items]);
        setActiveId(n.id);
    };

    const updateActive = (patch: Partial<Note>) => {
        if (!active) return;
        onChange(
            items.map((n) =>
                n.id === active.id ? { ...n, ...patch, updatedAt: Date.now() } : n,
            ),
        );
    };

    const remove = (id: string) => {
        onChange(items.filter((n) => n.id !== id));
        if (activeId === id) setActiveId(null);
    };

    return (
        <DashboardCard
            title={active ? 'Editing Note' : 'Notes'}
            icon={<FileText size={14} />}
            accent="#d4b483"
            showPlusIcon={!active}
            onPlus={addNote}
            rightSlot={
                active ? (
                    <button
                        onClick={() => setActiveId(null)}
                        className="text-xs text-[#778da9] hover:text-[#e0e1dd] flex items-center gap-1 px-2 py-1 rounded hover:bg-[#415a77]"
                    >
                        <ChevronLeft size={12} /> Back
                    </button>
                ) : (
                    <span className="text-[10px] font-mono text-[#778da9]">{items.length}</span>
                )
            }
            bodyClassName="flex flex-col"
        >
            {active ? (
                <div className="flex flex-col gap-2 h-full rounded-lg border border-[#d4b483]/35 bg-[#d4b483]/8 p-2">
                    <input
                        value={active.title}
                        onChange={(e) => updateActive({ title: e.target.value })}
                        placeholder="Title"
                        className="bg-transparent text-[#e0e1dd] text-base font-semibold focus:outline-none border-b border-[#415a77] pb-2"
                    />
                    <textarea
                        value={active.body}
                        onChange={(e) => updateActive({ body: e.target.value })}
                        placeholder="Write your thoughts, ideas, todos..."
                        className="bg-[#1b263b] text-[#e0e1dd] text-sm rounded-lg p-3 focus:outline-none border border-[#415a77] focus:border-[#778da9] min-h-[180px] resize-none leading-relaxed"
                    />
                    <div className="flex justify-between items-center text-[11px] text-[#415a77]">
                        <span>Saved {timeAgo(active.updatedAt)}</span>
                        <button
                            onClick={() => remove(active.id)}
                            className="text-[#c38d94] hover:text-[#e7c9cd] flex items-center gap-1"
                        >
                            <Trash2 size={11} /> Delete
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
                    {filtered.map((n) => (
                        <button
                            key={n.id}
                            onClick={() => setActiveId(n.id)}
                            className="w-full text-left group rounded-lg px-2 py-2 hover:bg-[#1b263b] transition-colors border border-transparent hover:border-[#415a77]"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm text-[#e0e1dd] truncate flex-1">
                                    {n.title || 'Untitled'}
                                </span>
                                <span className="text-[10px] text-[#415a77] font-mono shrink-0">
                                    {timeAgo(n.updatedAt)}
                                </span>
                            </div>
                            {n.body && (
                                <p className="text-xs text-[#778da9] line-clamp-1 mt-0.5">
                                    {n.body}
                                </p>
                            )}
                        </button>
                    ))}
                    {items.length === 0 && (
                        <button
                            onClick={addNote}
                            className="w-full border border-dashed border-[#d4b483]/45 hover:border-[#d4b483] rounded-lg p-4 text-xs text-[#8f7a56] hover:text-[#d4b483] transition-colors flex items-center justify-center gap-2"
                        >
                            <Plus size={14} /> Create your first note
                        </button>
                    )}
                    {items.length > 0 && filtered.length === 0 && (
                        <p className="text-xs text-[#415a77] italic px-2 py-3">No matches.</p>
                    )}
                </div>
            )}
        </DashboardCard>
    );
}
