'use client';

import { Edit2, Plus } from 'lucide-react';
import type { ReactNode } from 'react';

interface DashboardCardProps {
    title: string;
    children: ReactNode;
    icon?: ReactNode;
    accent?: string;
    showEditIcon?: boolean;
    showPlusIcon?: boolean;
    onEdit?: () => void;
    onPlus?: () => void;
    rightSlot?: ReactNode;
    bodyClassName?: string;
}

export function DashboardCard({
    title,
    children,
    icon,
    accent = '#778da9',
    showEditIcon = false,
    showPlusIcon = false,
    onEdit,
    onPlus,
    rightSlot,
    bodyClassName,
}: DashboardCardProps) {
    return (
        <div
            className="relative overflow-hidden bg-gradient-to-b from-[#22324a]/95 via-[#1b263b]/92 to-[#0d1b2a]/95 rounded-xl shadow-[0_18px_40px_-28px_rgba(13,27,42,0.95)] transition-all duration-300 h-full flex flex-col backdrop-blur group/card"
            style={{
                border: `1px solid ${accent}40`,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = `${accent}80`)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = `${accent}40`)}
        >
            <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, transparent 5%, ${accent}90 50%, transparent 95%)` }}
            />
            <div
                className="flex justify-between items-center px-4 py-3 bg-[#0d1b2a]/20"
                style={{ borderBottom: `1px solid ${accent}25` }}
            >
                <div className="flex items-center gap-2">
                    {icon && (
                        <span
                            className="flex items-center justify-center w-6 h-6 rounded-md"
                            style={{
                                backgroundColor: `${accent}1f`,
                                boxShadow: `inset 0 0 0 1px ${accent}2f`,
                                color: accent,
                            }}
                        >
                            {icon}
                        </span>
                    )}
                    <h3 className="text-xs font-semibold text-[#e0e1dd] uppercase tracking-[0.12em]">
                        {title}
                    </h3>
                </div>
                <div className="flex gap-2 items-center">
                    {rightSlot}
                    {showPlusIcon && (
                        <button
                            onClick={onPlus}
                            aria-label="Add"
                            className="text-[#778da9] hover:text-[#e0e1dd] transition-colors p-1 rounded hover:bg-[#415a77]"
                        >
                            <Plus size={14} />
                        </button>
                    )}
                    {showEditIcon && (
                        <button
                            onClick={onEdit}
                            aria-label="Edit"
                            className="text-[#778da9] hover:text-[#e0e1dd] transition-colors p-1 rounded hover:bg-[#415a77]"
                        >
                            <Edit2 size={14} />
                        </button>
                    )}
                </div>
            </div>
            <div className={`px-4 py-4 flex-1 ${bodyClassName ?? ''}`}>{children}</div>
        </div>
    );
}

interface CommandItemProps {
    title: string;
    command: string;
}

export function CommandItem({ title, command }: CommandItemProps) {
    return (
        <div className="py-2">
            <div className="text-sm font-medium text-[#e0e1dd]">{title}</div>
            <div className="text-xs text-[#778da9] font-mono bg-[#1b263b] border border-[#415a77] px-2 py-1 rounded mt-1">
                {command}
            </div>
        </div>
    );
}
