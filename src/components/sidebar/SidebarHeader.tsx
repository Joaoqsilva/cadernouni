import React from 'react';
import { User, Settings, Search } from 'lucide-react';

interface SidebarHeaderProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

export function SidebarHeader({ searchQuery, setSearchQuery }: SidebarHeaderProps) {
    return (
        <div className="px-6 pt-8 pb-4">
            <div className="flex items-center gap-4 mb-8">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white shadow-xl shadow-primary/20 ring-1 ring-white/10">
                    <User size={22} />
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-white truncate tracking-tight">CadernoUni</h3>
                    <p className="text-[11px] text-white/40 uppercase tracking-widest font-bold mt-0.5">Workspace Acadêmico</p>
                </div>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all">
                    <Settings size={18} />
                </button>
            </div>

            {/* Search Bar */}
            <div className="relative group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-primary transition-colors" size={18} />
                <input
                    type="text"
                    placeholder="Buscar cadernos..."
                    className="w-full sidebar-search-input rounded-xl py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/20 transition-all font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </div>
    );
}
