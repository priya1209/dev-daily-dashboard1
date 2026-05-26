'use client';

import { useState } from 'react';
import { Check, Code2, Copy, Pencil, Plus, Trash2, X } from 'lucide-react';
import { DashboardCard } from './DashboardCard';

export interface Snippet {
    id: string;
    title: string;
    code: string;
}

interface Props {
    items: Snippet[];
    onChange: (items: Snippet[]) => void;
    filter: string;
}

export function SnippetsCard({ items, onChange, filter }: Props) {
    const [adding, setAdding] = useState(false);
    const [title, setTitle] = useState('');
    const [code, setCode] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [eTitle, setETitle] = useState('');
    const [eCode, setECode] = useState('');
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const filtered = filter
        ? items.filter(
              (s) =>
                  s.title.toLowerCase().includes(filter.toLowerCase()) ||
                  s.code.toLowerCase().includes(filter.toLowerCase()),
          )
        : items;

    const add = () => {
        if (!title.trim() || !code.trim()) return;
        onChange([
            { id: crypto.randomUUID(), title: title.trim(), code: code.trim() },
            ...items,
        ]);
        setTitle('');
        setCode('');
        setAdding(false);
    };

    const remove = (id: string) => onChange(items.filter((s) => s.id !== id));

    const saveEdit = () => {
        if (!editingId || !eTitle.trim() || !eCode.trim()) return;
        onChange(
            items.map((s) =>
                s.id === editingId ? { ...s, title: eTitle.trim(), code: eCode.trim() } : s,
            ),
        );
        setEditingId(null);
    };

    const copy = async (s: Snippet) => {
        try {
            await navigator.clipboard.writeText(s.code);
            setCopiedId(s.id);
            setTimeout(() => setCopiedId((c) => (c === s.id ? null : c)), 1500);
        } catch {
            /* noop */
        }
    };

    return (
        <DashboardCard
            title="Snippets / Commands"
            icon={<Code2 size={14} />}
            accent="#9bc1a3"
            showPlusIcon
            onPlus={() => setAdding(true)}
            rightSlot={<span className="text-[10px] font-mono text-[#778da9]">{items.length}</span>}
        >
            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {filtered.map((s) =>
                    editingId === s.id ? (
                        <div key={s.id} className="flex flex-col gap-2 p-2 rounded-lg border border-[#9bc1a3]/40 bg-[#9bc1a3]/10">
                            <input
                                value={eTitle}
                                onChange={(e) => setETitle(e.target.value)}
                                className="bg-[#1b263b] text-[#e0e1dd] px-2 py-1 rounded text-sm border border-[#778da9] focus:outline-none"
                            />
                            <textarea
                                value={eCode}
                                onChange={(e) => setECode(e.target.value)}
                                className="bg-[#1b263b] text-[#e0e1dd] px-2 py-1 rounded text-xs font-mono border border-[#415a77] focus:outline-none focus:border-[#778da9] min-h-[80px]"
                            />
                            <div className="flex gap-2 justify-end">
                                <button onClick={saveEdit} className="text-[#9bc1a3] hover:text-[#cfe0d2]">
                                    <Check size={14} />
                                </button>
                                <button onClick={() => setEditingId(null)} className="text-[#c38d94] hover:text-[#e7c9cd]">
                                    <X size={14} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div
                            key={s.id}
                            className="group rounded-lg border border-[#415a77] hover:border-[#778da9]/40 transition-colors"
                        >
                            <div className="flex items-center justify-between px-2 py-1.5 border-b border-[#415a77]">
                                <span className="text-xs text-[#e0e1dd] font-medium truncate">{s.title}</span>
                                <div className="flex gap-1 items-center">
                                    <button
                                        onClick={() => copy(s)}
                                        className="text-[#778da9] hover:text-[#e0e1dd] p-1 rounded hover:bg-[#415a77]"
                                        title="Copy"
                                    >
                                        {copiedId === s.id ? (
                                            <Check size={12} className="text-[#9bc1a3]" />
                                        ) : (
                                            <Copy size={12} />
                                        )}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setEditingId(s.id);
                                            setETitle(s.title);
                                            setECode(s.code);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-[#778da9] hover:text-[#e0e1dd] p-1 rounded hover:bg-[#415a77]"
                                    >
                                        <Pencil size={12} />
                                    </button>
                                    <button
                                        onClick={() => remove(s.id)}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-[#778da9] hover:text-[#e7c9cd] p-1 rounded hover:bg-[#415a77]"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            </div>
                            <pre className="px-2 py-1.5 text-[11px] font-mono text-[#778da9] overflow-x-auto whitespace-pre-wrap break-all">
                                {s.code}
                            </pre>
                        </div>
                    ),
                )}

                {items.length === 0 && !adding && (
                    <p className="text-xs text-[#415a77] italic">No snippets yet. Save your daily commands.</p>
                )}
            </div>

            {adding ? (
                <div className="mt-3 pt-3 border-t border-[#9bc1a3]/45 bg-[#9bc1a3]/8 rounded-lg px-2 pb-2 flex flex-col gap-2">
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Title (e.g. Reset branch)"
                        className="bg-[#1b263b] text-[#e0e1dd] px-2 py-1.5 rounded text-sm border border-[#415a77] focus:outline-none focus:border-[#778da9]"
                    />
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="git reset --hard origin/main"
                        className="bg-[#1b263b] text-[#e0e1dd] px-2 py-1.5 rounded text-xs font-mono border border-[#415a77] focus:outline-none focus:border-[#778da9] min-h-[60px]"
                    />
                    <div className="flex gap-2">
                        <button
                            onClick={add}
                            className="bg-gradient-to-r from-[#415a77] to-[#778da9] text-[#e0e1dd] px-3 py-1.5 rounded text-xs font-medium flex-1"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => {
                                setAdding(false);
                                setTitle('');
                                setCode('');
                            }}
                            className="bg-[#415a77] text-[#e0e1dd] px-3 py-1.5 rounded text-xs"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setAdding(true)}
                    className="mt-3 text-xs text-[#778da9] hover:text-[#e0e1dd] transition-colors flex items-center gap-1"
                >
                    <Plus size={12} /> Add snippet
                </button>
            )}
        </DashboardCard>
    );
}
