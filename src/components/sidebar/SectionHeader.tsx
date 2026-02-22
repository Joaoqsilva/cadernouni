import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Hash, Plus, Pencil, Trash2 } from 'lucide-react';

interface SectionHeaderProps {
    section: any;
    isEditing: boolean;
    setEditingId: (id: string | null) => void;
    onUpdate: (title: string) => void;
    onDelete: () => void;
    onCreatePage: () => void;
}

export function SectionHeader({
    section, isEditing, setEditingId, onUpdate, onDelete, onCreatePage
}: SectionHeaderProps) {
    const { setNodeRef, isOver } = useDroppable({ id: section.id });

    return (
        <div
            ref={setNodeRef}
            className={`group/section flex items-center justify-between py-2.5 px-3 rounded-xl transition-all relative ${isOver ? 'bg-primary/20 scale-[1.02]' : 'hover:bg-white/5'}`}
        >
            <div className="flex items-center gap-2.5 min-w-0">
                <Hash size={16} className={isOver ? 'text-primary' : 'text-white/10'} />
                {isEditing ? (
                    <input
                        autoFocus
                        className="bg-transparent text-[11px] font-bold text-white outline-none border-b border-primary/40 w-32"
                        value={section.title}
                        onChange={(e) => onUpdate(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') setEditingId(null); }}
                        onBlur={() => setEditingId(null)}
                    />
                ) : (
                    <span className={`text-xs font-bold uppercase tracking-[0.15em] truncate ${isOver ? 'text-primary' : 'text-white/30 group-hover/section:text-white/70'}`}>
                        {section.title}
                    </span>
                )}
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover/section:opacity-100 transition-opacity">
                <button onClick={onCreatePage} className="p-1 text-white/20 hover:text-white" title="Nova Página"><Plus size={14} /></button>
                <button onClick={() => setEditingId(section.id)} className="p-1 text-white/20 hover:text-blue-400" title="Renomear"><Pencil size={12} /></button>
                <button onClick={onDelete} className="p-1 text-white/20 hover:text-red-400" title="Excluir"><Trash2 size={12} /></button>
            </div>
        </div>
    );
}
