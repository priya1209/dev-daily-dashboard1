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
    accent = '#5149E5',
    showEditIcon = false,
    showPlusIcon = false,
    onEdit,
    onPlus,
    rightSlot,
    bodyClassName,
}: DashboardCardProps) {
    return (
        <div
            className="relative bg-gradient-to-br from-[#0B1020]/90 to-[#070B17]/90 border border-[#1F2235] rounded-xl shadow-[0_8px_30px_-12px_rgba(81,73,229,0.25)] hover:border-[#2D2D3A] transition-colors h-full flex flex-col backdrop-blur"
        >
            <div
                className="absolute top-0 left-4 right-4 h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
            />
            <div className="flex justify-between items-center px-4 py-3 border-b border-[#1F2235]">
                <div className="flex items-center gap-2">
                    {icon && (
                        <span
                            className="flex items-center justify-center w-6 h-6 rounded-md"
                            style={{ backgroundColor: `${accent}22`, color: accent }}
                        >
                            {icon}
                        </span>
                    )}
                    <h3 className="text-xs font-semibold text-[#A0A0B0] uppercase tracking-[0.12em]">
                        {title}
                    </h3>
                </div>
                <div className="flex gap-2 items-center">
                    {rightSlot}
                    {showPlusIcon && (
                        <button
                            onClick={onPlus}
                            aria-label="Add"
                            className="text-[#A0A0B0] hover:text-white transition-colors p-1 rounded hover:bg-[#1F2235]"
                        >
                            <Plus size={14} />
                        </button>
                    )}
                    {showEditIcon && (
                        <button
                            onClick={onEdit}
                            aria-label="Edit"
                            className="text-[#A0A0B0] hover:text-white transition-colors p-1 rounded hover:bg-[#1F2235]"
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
            <div className="text-sm font-medium text-white">{title}</div>
            <div className="text-xs text-[#A0A0B0] font-mono bg-[#2D2D3A] px-2 py-1 rounded mt-1">
                {command}
            </div>
        </div>
    );
}
