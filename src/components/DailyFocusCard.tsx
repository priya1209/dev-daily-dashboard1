'use client';

import { useState } from 'react';
import { Check, ClipboardCheck, Pencil, Plus, Target, Trash2, X } from 'lucide-react';
import { DashboardCard } from './DashboardCard';

export interface FocusItem {
    id: string;
    text: string;
    done: boolean;
}

interface Props {
    items: FocusItem[];
    onChange: (items: FocusItem[]) => void;
    filter: string;
    checklistEnabled: boolean;
    onChecklistEnabledChange: (enabled: boolean) => void;
}

interface ChecklistState {
    tests: boolean;
    types: boolean;
    edges: boolean;
    rollback: boolean;
}

const initialChecklist: ChecklistState = {
    tests: false,
    types: false,
    edges: false,
    rollback: false,
};

export function DailyFocusCard({
    items,
    onChange,
    filter,
    checklistEnabled,
    onChecklistEnabledChange,
}: Props) {
    const [adding, setAdding] = useState(false);
    const [draft, setDraft] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editText, setEditText] = useState('');
    const [pendingDoneId, setPendingDoneId] = useState<string | null>(null);
    const [checks, setChecks] = useState<ChecklistState>(initialChecklist);

    const filtered = filter
        ? items.filter((i) => i.text.toLowerCase().includes(filter.toLowerCase()))
        : items;

    const completed = items.filter((i) => i.done).length;
    const pct = items.length ? Math.round((completed / items.length) * 100) : 0;

    const add = () => {
        const t = draft.trim();
        if (!t) return;
        onChange([...items, { id: crypto.randomUUID(), text: t, done: false }]);
        setDraft('');
        setAdding(false);
    };

    const markDone = (id: string) => {
        onChange(items.map((i) => (i.id === id ? { ...i, done: true } : i)));
    };

    const toggle = (id: string) => {
        const current = items.find((i) => i.id === id);
        if (!current) return;

        if (!current.done && checklistEnabled) {
            setPendingDoneId(id);
            setChecks(initialChecklist);
            return;
        }

        if (current.done) {
            onChange(items.map((i) => (i.id === id ? { ...i, done: false } : i)));
            return;
        }

        markDone(id);
    };

    const remove = (id: string) => {
        onChange(items.filter((i) => i.id !== id));
        if (pendingDoneId === id) {
            setPendingDoneId(null);
            setChecks(initialChecklist);
        }
    };

    const saveEdit = () => {
        if (!editingId || !editText.trim()) return;
        onChange(items.map((i) => (i.id === editingId ? { ...i, text: editText.trim() } : i)));
        setEditingId(null);
        setEditText('');
    };

    return (
        <DashboardCard
            title="Daily Focus"
            icon={<Target size={14} />}
            accent="#5149E5"
            showPlusIcon
            onPlus={() => setAdding(true)}
            rightSlot={
                <div className="flex items-center gap-2">
                    <div className="relative group/checklist">
                        <button
                            onClick={() => onChecklistEnabledChange(!checklistEnabled)}
                            className={`text-[10px] px-2 py-1 rounded border flex items-center gap-1 transition-colors ${checklistEnabled
                                ? 'border-[#5149E5]/60 text-[#C6C1FF] bg-[#5149E5]/15'
                                : 'border-[#2D2D3A] text-[#A0A0B0] hover:text-white'
                                }`}
                        >
                            <ClipboardCheck size={11} />
                            Checklist {checklistEnabled ? 'on' : 'off'}
                        </button>
                        <div className="pointer-events-none absolute right-0 top-full mt-2 w-44 rounded-lg border border-[#2D2D3A] bg-[#0B1020] p-3 text-[10px] text-[#A0A0B0] opacity-0 shadow-xl transition-opacity group-hover/checklist:opacity-100">
                            <p className="mb-2 text-[#C6C1FF] uppercase tracking-wide">
                                Checklist preview
                            </p>
                            <ul className="space-y-1">
                                <li>Tests added</li>
                                <li>Types safe</li>
                                <li>Edge cases checked</li>
                                <li>Rollback plan</li>
                            </ul>
                        </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#A0A0B0]">
                        {completed}/{items.length}
                    </span>
                </div>
            }
        >
            <div className="mb-3">
                <div className="h-1 w-full bg-[#1F2235] rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-[#5149E5] to-[#8B5CF6] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                    />
                </div>
            </div>
            <div className="space-y-2">
                {filtered.map((item, idx) => (
                    <div
                        key={item.id}
                        className="rounded-lg px-2 py-1.5 hover:bg-[#0F1428] transition-colors"
                    >
                        <div className="flex items-center gap-3 group">
                            <button
                                onClick={() => toggle(item.id)}
                                className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${item.done
                                        ? 'bg-[#5149E5] border-[#5149E5]'
                                        : 'border-[#3D3D4A] hover:border-[#5149E5]'
                                    }`}
                                aria-label="toggle done"
                            >
                                {item.done && <Check size={10} className="text-white" />}
                            </button>
                            <span className="text-[11px] text-[#5149E5] font-mono w-5">
                                {String(idx + 1).padStart(2, '0')}
                            </span>
                            {editingId === item.id ? (
                                <div className="flex items-center gap-2 flex-1">
                                    <input
                                        value={editText}
                                        onChange={(e) => setEditText(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') saveEdit();
                                            if (e.key === 'Escape') setEditingId(null);
                                        }}
                                        autoFocus
                                        className="flex-1 bg-[#0B1020] text-white px-2 py-1 rounded text-sm border border-[#5149E5] focus:outline-none"
                                    />
                                    <button onClick={saveEdit} className="text-emerald-400 hover:text-emerald-300">
                                        <Check size={14} />
                                    </button>
                                    <button onClick={() => setEditingId(null)} className="text-red-400 hover:text-red-300">
                                        <X size={14} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <span
                                        className={`text-sm flex-1 ${item.done ? 'text-[#6A6A78] line-through' : 'text-white'
                                            }`}
                                    >
                                        {item.text}
                                    </span>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                        <button
                                            onClick={() => {
                                                setEditingId(item.id);
                                                setEditText(item.text);
                                            }}
                                            className="text-[#A0A0B0] hover:text-white p-1 rounded hover:bg-[#1F2235]"
                                        >
                                            <Pencil size={12} />
                                        </button>
                                        <button
                                            onClick={() => remove(item.id)}
                                            className="text-[#A0A0B0] hover:text-red-400 p-1 rounded hover:bg-[#1F2235]"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>

                        {pendingDoneId === item.id && (
                            <div className="mt-2 ml-8 rounded-lg border border-[#2D2D3A] bg-[#0B1020] p-3">
                                <p className="text-[11px] text-[#C6C1FF] mb-2">
                                    Optional code smell checklist before mark done:
                                </p>
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                    <label className="text-xs text-[#A0A0B0] flex items-center gap-1.5">
                                        <input
                                            type="checkbox"
                                            checked={checks.tests}
                                            onChange={(e) => setChecks((p) => ({ ...p, tests: e.target.checked }))}
                                        />
                                        Tests added
                                    </label>
                                    <label className="text-xs text-[#A0A0B0] flex items-center gap-1.5">
                                        <input
                                            type="checkbox"
                                            checked={checks.types}
                                            onChange={(e) => setChecks((p) => ({ ...p, types: e.target.checked }))}
                                        />
                                        Types safe
                                    </label>
                                    <label className="text-xs text-[#A0A0B0] flex items-center gap-1.5">
                                        <input
                                            type="checkbox"
                                            checked={checks.edges}
                                            onChange={(e) => setChecks((p) => ({ ...p, edges: e.target.checked }))}
                                        />
                                        Edge cases checked
                                    </label>
                                    <label className="text-xs text-[#A0A0B0] flex items-center gap-1.5">
                                        <input
                                            type="checkbox"
                                            checked={checks.rollback}
                                            onChange={(e) => setChecks((p) => ({ ...p, rollback: e.target.checked }))}
                                        />
                                        Rollback plan
                                    </label>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] text-[#6A6A78] font-mono">
                                        {Object.values(checks).filter(Boolean).length}/4 checked
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => {
                                                markDone(item.id);
                                                setPendingDoneId(null);
                                                setChecks(initialChecklist);
                                            }}
                                            className="text-xs px-2 py-1 rounded bg-[#1F2235] text-white"
                                        >
                                            Skip checklist
                                        </button>
                                        <button
                                            onClick={() => {
                                                markDone(item.id);
                                                setPendingDoneId(null);
                                                setChecks(initialChecklist);
                                            }}
                                            className="text-xs px-2 py-1 rounded bg-[#5149E5] text-white"
                                        >
                                            Mark done
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {adding ? (
                    <div className="flex items-center gap-2 pt-1">
                        <input
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') add();
                                if (e.key === 'Escape') {
                                    setAdding(false);
                                    setDraft('');
                                }
                            }}
                            autoFocus
                            placeholder="What's the focus?"
                            className="flex-1 bg-[#0B1020] text-white px-2 py-1 rounded text-sm border border-[#5149E5] focus:outline-none"
                        />
                        <button onClick={add} className="text-emerald-400 hover:text-emerald-300">
                            <Check size={14} />
                        </button>
                        <button
                            onClick={() => {
                                setAdding(false);
                                setDraft('');
                            }}
                            className="text-red-400 hover:text-red-300"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setAdding(true)}
                        className="text-xs text-[#5149E5] hover:text-[#8B5CF6] transition-colors flex items-center gap-1 pt-1"
                    >
                        <Plus size={12} /> Add focus item
                    </button>
                )}

                {items.length === 0 && !adding && (
                    <p className="text-xs text-[#6A6A78] italic">No focus items yet. Set goals for the day.</p>
                )}
            </div>
        </DashboardCard>
    );
}
