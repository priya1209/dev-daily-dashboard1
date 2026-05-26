'use client';

import { useState } from 'react';
import { Bookmark, Check, ExternalLink, Link2, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { DashboardCard } from './DashboardCard';

export interface LinkItem {
    id: string;
    name: string;
    url: string;
    favorite?: boolean;
}

interface Props {
    items: LinkItem[];
    onChange: (items: LinkItem[]) => void;
    filter: string;
}

function normalizeUrl(u: string) {
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    return `https://${u}`;
}

function faviconFor(url: string) {
    try {
        const u = new URL(normalizeUrl(url));
        return `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=64`;
    } catch {
        return '';
    }
}

function hostFor(url: string) {
    try {
        return new URL(normalizeUrl(url)).hostname.replace(/^www\./, '');
    } catch {
        return url;
    }
}

export function LinksCard({ items, onChange, filter }: Props) {
    const [adding, setAdding] = useState(false);
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editUrl, setEditUrl] = useState('');

    const filtered = filter
        ? items.filter(
              (i) =>
                  i.name.toLowerCase().includes(filter.toLowerCase()) ||
                  i.url.toLowerCase().includes(filter.toLowerCase()),
          )
        : items;
    const sorted = [...filtered].sort(
        (a, b) => Number(!!b.favorite) - Number(!!a.favorite),
    );

    const add = () => {
        if (!name.trim() || !url.trim()) return;
        onChange([
            ...items,
            { id: crypto.randomUUID(), name: name.trim(), url: normalizeUrl(url.trim()) },
        ]);
        setName('');
        setUrl('');
        setAdding(false);
    };

    const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
    const toggleFav = (id: string) =>
        onChange(items.map((i) => (i.id === id ? { ...i, favorite: !i.favorite } : i)));

    const saveEdit = () => {
        if (!editingId || !editName.trim() || !editUrl.trim()) return;
        onChange(
            items.map((i) =>
                i.id === editingId
                    ? { ...i, name: editName.trim(), url: normalizeUrl(editUrl.trim()) }
                    : i,
            ),
        );
        setEditingId(null);
    };

    return (
        <DashboardCard
            title="Important Links"
            icon={<Link2 size={14} />}
            accent="#06B6D4"
            showPlusIcon
            onPlus={() => setAdding(true)}
            rightSlot={
                <span className="text-[10px] font-mono text-[#A0A0B0]">{items.length}</span>
            }
        >
            <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
                {sorted.map((item) =>
                    editingId === item.id ? (
                        <div key={item.id} className="flex flex-col gap-1 p-2 rounded-lg bg-[#0F1428]">
                            <input
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Name"
                                className="bg-[#0B1020] text-white px-2 py-1 rounded text-sm border border-[#06B6D4] focus:outline-none"
                            />
                            <input
                                value={editUrl}
                                onChange={(e) => setEditUrl(e.target.value)}
                                placeholder="https://..."
                                className="bg-[#0B1020] text-white px-2 py-1 rounded text-sm border border-[#1F2235] focus:outline-none focus:border-[#06B6D4]"
                            />
                            <div className="flex gap-2 justify-end">
                                <button onClick={saveEdit} className="text-emerald-400 hover:text-emerald-300">
                                    <Check size={14} />
                                </button>
                                <button onClick={() => setEditingId(null)} className="text-red-400 hover:text-red-300">
                                    <X size={14} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div
                            key={item.id}
                            className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-[#0F1428] transition-colors"
                        >
                            {faviconFor(item.url) ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={faviconFor(item.url)}
                                    alt=""
                                    className="w-5 h-5 rounded"
                                    onError={(e) => {
                                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                                    }}
                                />
                            ) : (
                                <Bookmark size={14} className="text-[#06B6D4]" />
                            )}
                            <a
                                href={normalizeUrl(item.url)}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="flex-1 flex flex-col min-w-0"
                            >
                                <span className="text-sm text-white truncate group-hover:text-[#06B6D4] transition-colors">
                                    {item.name}
                                </span>
                                <span className="text-[10px] text-[#6A6A78] truncate font-mono">
                                    {hostFor(item.url)}
                                </span>
                            </a>
                            <button
                                onClick={() => toggleFav(item.id)}
                                className="text-[#A0A0B0] hover:text-yellow-400 p-1 rounded hover:bg-[#1F2235]"
                                aria-label="favorite"
                            >
                                <Star size={12} fill={item.favorite ? '#FACC15' : 'transparent'} color={item.favorite ? '#FACC15' : 'currentColor'} />
                            </button>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                <button
                                    onClick={() => {
                                        setEditingId(item.id);
                                        setEditName(item.name);
                                        setEditUrl(item.url);
                                    }}
                                    className="text-[#A0A0B0] hover:text-white p-1 rounded hover:bg-[#1F2235]"
                                >
                                    <Pencil size={12} />
                                </button>
                                <a
                                    href={normalizeUrl(item.url)}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="text-[#A0A0B0] hover:text-white p-1 rounded hover:bg-[#1F2235]"
                                >
                                    <ExternalLink size={12} />
                                </a>
                                <button
                                    onClick={() => remove(item.id)}
                                    className="text-[#A0A0B0] hover:text-red-400 p-1 rounded hover:bg-[#1F2235]"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        </div>
                    ),
                )}

                {items.length === 0 && !adding && (
                    <p className="text-xs text-[#6A6A78] italic">No links saved. Add your most-used dev sites.</p>
                )}
            </div>

            {adding ? (
                <div className="mt-3 pt-3 border-t border-[#1F2235] flex flex-col gap-2">
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Name (e.g. GitHub)"
                        className="bg-[#0B1020] text-white px-2 py-1.5 rounded text-sm border border-[#1F2235] focus:outline-none focus:border-[#06B6D4]"
                    />
                    <input
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && add()}
                        placeholder="https://github.com"
                        className="bg-[#0B1020] text-white px-2 py-1.5 rounded text-sm border border-[#1F2235] focus:outline-none focus:border-[#06B6D4]"
                    />
                    <div className="flex gap-2">
                        <button
                            onClick={add}
                            className="bg-gradient-to-r from-[#06B6D4] to-[#0891B2] text-white px-3 py-1.5 rounded text-xs font-medium flex-1"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => {
                                setAdding(false);
                                setName('');
                                setUrl('');
                            }}
                            className="bg-[#1F2235] text-white px-3 py-1.5 rounded text-xs"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setAdding(true)}
                    className="mt-3 text-xs text-[#06B6D4] hover:text-[#22D3EE] transition-colors flex items-center gap-1"
                >
                    <Plus size={12} /> Add link
                </button>
            )}
        </DashboardCard>
    );
}
