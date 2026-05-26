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

function getValidUrl(u: string) {
    try {
        const normalized = normalizeUrl(u.trim());
        const parsed = new URL(normalized);
        if (!/^https?:$/i.test(parsed.protocol)) return null;
        return parsed.toString();
    } catch {
        return null;
    }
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
    const [urlError, setUrlError] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editUrl, setEditUrl] = useState('');
    const [editUrlError, setEditUrlError] = useState('');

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
    const canAdd = Boolean(name.trim() && getValidUrl(url));
    const canSaveEdit = Boolean(editName.trim() && getValidUrl(editUrl));

    const add = () => {
        if (!name.trim() || !url.trim()) return;
        const validUrl = getValidUrl(url);
        if (!validUrl) {
            setUrlError('Enter valid http/https link');
            return;
        }
        onChange([
            ...items,
            { id: crypto.randomUUID(), name: name.trim(), url: validUrl },
        ]);
        setName('');
        setUrl('');
        setUrlError('');
        setAdding(false);
    };

    const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
    const toggleFav = (id: string) =>
        onChange(items.map((i) => (i.id === id ? { ...i, favorite: !i.favorite } : i)));

    const saveEdit = () => {
        if (!editingId || !editName.trim() || !editUrl.trim()) return;
        const validUrl = getValidUrl(editUrl);
        if (!validUrl) {
            setEditUrlError('Enter valid http/https link');
            return;
        }
        onChange(
            items.map((i) =>
                i.id === editingId
                    ? { ...i, name: editName.trim(), url: validUrl }
                    : i,
            ),
        );
        setEditingId(null);
        setEditUrlError('');
    };

    return (
        <DashboardCard
            title="Important Links"
            icon={<Link2 size={14} />}
            accent="#8fa5c4"
            showPlusIcon
            onPlus={() => setAdding(true)}
            rightSlot={
                <span className="text-[10px] font-mono text-[#778da9]">{items.length}</span>
            }
        >
            <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
                {sorted.map((item) =>
                    editingId === item.id ? (
                        <div key={item.id} className="flex flex-col gap-1 p-2 rounded-lg border border-[#8fa5c4]/40 bg-[#8fa5c4]/10">
                            <input
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Name"
                                className="bg-[#1b263b] text-[#e0e1dd] px-2 py-1 rounded text-sm border border-[#778da9] focus:outline-none"
                            />
                            <input
                                value={editUrl}
                                onChange={(e) => {
                                    const next = e.target.value;
                                    setEditUrl(next);
                                    if (editUrlError) {
                                        setEditUrlError(getValidUrl(next) ? '' : 'Enter valid http/https link');
                                    }
                                }}
                                onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                                placeholder="https://..."
                                className={`bg-[#1b263b] text-[#e0e1dd] px-2 py-1 rounded text-sm border focus:outline-none ${editUrlError ? 'border-[#c38d94] focus:border-[#c38d94]' : 'border-[#415a77] focus:border-[#778da9]'}`}
                            />
                            {editUrlError && (
                                <p className="text-[10px] text-[#e7c9cd]">{editUrlError}</p>
                            )}
                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={saveEdit}
                                    disabled={!canSaveEdit}
                                    className={`rounded-md px-2 py-1 transition-colors ${canSaveEdit
                                            ? 'bg-[#5d7b69] text-[#cfe0d2] hover:bg-[#9bc1a3] hover:text-[#0d1b2a]'
                                            : 'bg-[#415a77] text-[#778da9] cursor-not-allowed'
                                        }`}
                                >
                                    <Check size={14} />
                                </button>
                                <button
                                    onClick={() => {
                                        setEditingId(null);
                                        setEditUrlError('');
                                    }}
                                    className="text-[#c38d94] hover:text-[#e7c9cd]"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div
                            key={item.id}
                            className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-[#1b263b] transition-colors"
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
                                <Bookmark size={14} className="text-[#778da9]" />
                            )}
                            <a
                                href={getValidUrl(item.url) ?? '#'}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="flex-1 flex flex-col min-w-0"
                            >
                                <span className="text-sm text-[#e0e1dd] truncate group-hover:text-[#778da9] transition-colors">
                                    {item.name}
                                </span>
                                <span className="text-[10px] text-[#415a77] truncate font-mono">
                                    {hostFor(item.url)}
                                </span>
                            </a>
                            <button
                                onClick={() => toggleFav(item.id)}
                                className={`p-1 rounded transition-colors ${item.favorite ? 'text-[#d4b483]' : 'text-[#778da9] hover:text-[#d4b483]'} hover:bg-[#415a77]`}
                                aria-label="favorite"
                            >
                                <Star size={12} fill={item.favorite ? '#d4b483' : 'transparent'} color={item.favorite ? '#d4b483' : 'currentColor'} />
                            </button>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                <button
                                    onClick={() => {
                                        setEditingId(item.id);
                                        setEditName(item.name);
                                        setEditUrl(item.url);
                                        setEditUrlError('');
                                    }}
                                    className="text-[#778da9] hover:text-[#e0e1dd] p-1 rounded hover:bg-[#415a77]"
                                >
                                    <Pencil size={12} />
                                </button>
                                <a
                                    href={getValidUrl(item.url) ?? '#'}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="text-[#778da9] hover:text-[#e0e1dd] p-1 rounded hover:bg-[#415a77]"
                                >
                                    <ExternalLink size={12} />
                                </a>
                                <button
                                    onClick={() => remove(item.id)}
                                    className="text-[#778da9] hover:text-[#e7c9cd] p-1 rounded hover:bg-[#415a77]"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        </div>
                    ),
                )}

                {items.length === 0 && !adding && (
                    <p className="text-xs text-[#415a77] italic">No links saved. Add your most-used dev sites.</p>
                )}
            </div>

            {adding ? (
                <div className="mt-3 pt-3 border-t border-[#8fa5c4]/45 bg-[#8fa5c4]/8 rounded-lg px-2 pb-2 flex flex-col gap-2">
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Name (e.g. GitHub)"
                        className="bg-[#1b263b] text-[#e0e1dd] px-2 py-1.5 rounded text-sm border border-[#415a77] focus:outline-none focus:border-[#778da9]"
                    />
                    <input
                        value={url}
                        onChange={(e) => {
                            const next = e.target.value;
                            setUrl(next);
                            if (urlError) {
                                setUrlError(getValidUrl(next) ? '' : 'Enter valid http/https link');
                            }
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && add()}
                        placeholder="https://github.com"
                        className={`bg-[#1b263b] text-[#e0e1dd] px-2 py-1.5 rounded text-sm border focus:outline-none ${urlError ? 'border-[#c38d94] focus:border-[#c38d94]' : 'border-[#415a77] focus:border-[#778da9]'}`}
                    />
                    {urlError && (
                        <p className="text-[10px] text-[#e7c9cd]">{urlError}</p>
                    )}
                    <div className="flex gap-2">
                        <button
                            onClick={add}
                            disabled={!canAdd}
                            className={`px-3 py-1.5 rounded text-xs font-medium flex-1 transition-colors ${canAdd
                                    ? 'bg-gradient-to-r from-[#5d7b69] to-[#9bc1a3] text-[#0d1b2a]'
                                    : 'bg-[#415a77] text-[#778da9] cursor-not-allowed'
                                }`}
                        >
                            Save
                        </button>
                        <button
                            onClick={() => {
                                setAdding(false);
                                setName('');
                                setUrl('');
                                setUrlError('');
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
                    <Plus size={12} /> Add link
                </button>
            )}
        </DashboardCard>
    );
}
