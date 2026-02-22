import React from 'react';
import { Clock, Star } from 'lucide-react';

interface SidebarNavProps {
    starredPagesCount: number;
}

export function SidebarNav({ starredPagesCount }: SidebarNavProps) {
    return (
        <div className="px-6 mb-8 mt-2">
            <div className="flex items-center justify-between items-center px-1 mb-3">
                <span className="text-[11px] text-white/30 font-bold uppercase tracking-[0.15em]">Acesso Rápido</span>
            </div>
            <div className="space-y-1.5">
                <QuickLink icon={<Clock size={18} />} label="Recentes" count={3} />
                <QuickLink icon={<Star size={18} />} label="Favoritos" count={starredPagesCount} />
            </div>
        </div>
    );
}

function QuickLink({ icon, label, count }: { icon: React.ReactNode, label: string, count: number }) {
    return (
        <div className="flex items-center justify-between px-3.5 py-3.5 rounded-xl hover:bg-white/5 cursor-pointer transition-all group border border-transparent hover:border-white/5">
            <div className="flex items-center gap-3.5 text-white/50 group-hover:text-primary transition-colors">
                {icon}
                <span className="text-sm font-semibold tracking-wide">{label}</span>
            </div>
            {count > 0 && <span className="text-[11px] font-bold bg-white/5 text-white/30 px-2.5 py-0.5 rounded-md group-hover:bg-primary/20 group-hover:text-primary transition-all">{count}</span>}
        </div>
    );
}
