'use client';

import { useRef, useState } from 'react';
import { Header } from '@/src/components/Header';
import { DailyFocusCard, type FocusItem } from '@/src/components/DailyFocusCard';
import { LinksCard, type LinkItem } from '@/src/components/LinksCard';
import { NotesCard, type Note } from '@/src/components/NotesCard';
import { SnippetsCard, type Snippet } from '@/src/components/SnippetsCard';
import { StatsCard } from '@/src/components/StatsCard';
import { PomodoroCard } from '@/src/components/PomodoroCard';
import { useStore } from '@/src/libs/useStore';

const DEFAULT_FOCUS: FocusItem[] = [];

const DEFAULT_LINKS: LinkItem[] = [
];

const DEFAULT_NOTES: Note[] = [];
const DEFAULT_SNIPPETS: Snippet[] = [];

type FlowStreak = Record<string, { focus: number; pomodoro: number }>;

function todayKey() {
    return new Date().toISOString().slice(0, 10);
}

export default function Dashboard() {
    const [search, setSearch] = useState('');
    const importRef = useRef<HTMLInputElement | null>(null);

    const [focus, setFocus] = useStore<FocusItem[]>('focusItems', DEFAULT_FOCUS);
    const [links, setLinks] = useStore<LinkItem[]>('links', DEFAULT_LINKS);
    const [notes, setNotes] = useStore<Note[]>('notes', DEFAULT_NOTES);
    const [snippets, setSnippets] = useStore<Snippet[]>('snippets', DEFAULT_SNIPPETS);
    const [flowStreak, setFlowStreak] = useStore<FlowStreak>('flowStreak', {});
    const [focusChecklistEnabled, setFocusChecklistEnabled] = useStore<boolean>(
        'focusChecklistEnabled',
        true,
    );

    const focusDone = focus.filter((f) => f.done).length;

    const incrementFlow = (key: 'focus' | 'pomodoro', by = 1) => {
        setFlowStreak((prev) => {
            const dayKey = todayKey();
            const day = prev[dayKey] ?? { focus: 0, pomodoro: 0 };
            return {
                ...prev,
                [dayKey]: { ...day, [key]: day[key] + by },
            };
        });
    };

    const handleFocusChange = (next: FocusItem[]) => {
        const prevDoneById = new Map(focus.map((item) => [item.id, item.done]));
        let newlyCompleted = 0;
        for (const item of next) {
            if (item.done && !prevDoneById.get(item.id)) {
                newlyCompleted += 1;
            }
        }
        if (newlyCompleted > 0) incrementFlow('focus', newlyCompleted);
        setFocus(next);
    };

    const exportBackup = () => {
        const payload = {
            version: 1,
            exportedAt: new Date().toISOString(),
            data: {
                focus,
                links,
                notes,
                snippets,
                flowStreak,
                focusChecklistEnabled,
            },
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], {
            type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dev-dashboard-backup-${todayKey()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const importBackup = async (file: File) => {
        const text = await file.text();
        const parsed = JSON.parse(text) as {
            data?: {
                focus?: FocusItem[];
                links?: LinkItem[];
                notes?: Note[];
                snippets?: Snippet[];
                flowStreak?: FlowStreak;
                focusChecklistEnabled?: boolean;
            };
        };
        const data = parsed.data;
        if (!data) return;
        if (Array.isArray(data.focus)) setFocus(data.focus);
        if (Array.isArray(data.links)) setLinks(data.links);
        if (Array.isArray(data.notes)) setNotes(data.notes);
        if (Array.isArray(data.snippets)) setSnippets(data.snippets);
        if (data.flowStreak && typeof data.flowStreak === 'object') setFlowStreak(data.flowStreak);
        if (typeof data.focusChecklistEnabled === 'boolean') {
            setFocusChecklistEnabled(data.focusChecklistEnabled);
        }
    };

    return (
        <div className="min-h-screen bg-[#0d1b2a] bg-[radial-gradient(ellipse_at_top_left,rgba(126,168,190,0.12),transparent_40%),radial-gradient(ellipse_at_top_right,rgba(184,169,201,0.10),transparent_40%),radial-gradient(ellipse_at_bottom_left,rgba(155,193,163,0.08),transparent_35%)] p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                <Header search={search} onSearchChange={setSearch} />

                <div className="mb-4 flex justify-end gap-2">
                    <button
                        onClick={exportBackup}
                        className="text-xs px-3 py-1.5 rounded-md border border-[#415a77] bg-[#1b263b] text-[#e0e1dd] hover:border-[#778da9] hover:bg-[#415a77] transition-colors"
                    >
                        Export backup
                    </button>
                    <button
                        onClick={() => importRef.current?.click()}
                        className="text-xs px-3 py-1.5 rounded-md bg-[#778da9] text-[#0d1b2a] hover:bg-[#e0e1dd] transition-colors font-medium"
                    >
                        Import backup
                    </button>
                    <input
                        ref={importRef}
                        type="file"
                        accept=".json,application/json"
                        className="hidden"
                        onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                                await importBackup(file);
                            } catch (error) {
                                console.error('Invalid backup file', error);
                            } finally {
                                e.currentTarget.value = '';
                            }
                        }}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-4">
                    <DailyFocusCard
                        items={focus}
                        onChange={handleFocusChange}
                        filter={search}
                        checklistEnabled={focusChecklistEnabled}
                        onChecklistEnabledChange={setFocusChecklistEnabled}
                    />
                    <NotesCard items={notes} onChange={setNotes} filter={search} />
                    <LinksCard items={links} onChange={setLinks} filter={search} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    <SnippetsCard items={snippets} onChange={setSnippets} filter={search} />
                    <StatsCard
                        focusTotal={focus.length}
                        focusDone={focusDone}
                        notes={notes.length}
                        links={links.length}
                        snippets={snippets.length}
                        streakData={flowStreak}
                    />
                    <PomodoroCard onFocusSessionComplete={() => incrementFlow('pomodoro', 1)} />
                </div>

                <footer className="text-center text-[10px] text-[#778da9] mt-8 tracking-wider uppercase">
                    Build, track, recover, repeat
                </footer>
            </div>
        </div>
    );
}
