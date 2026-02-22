import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FileText, Star, Pencil, Trash2, GripVertical } from 'lucide-react';
import { Page } from '@/types';

interface PageItemProps {
    page: Page;
    isActive: boolean;
    isEditing: boolean;
    setEditingId: (id: string | null) => void;
    onClick: () => void;
    onUpdate: (updates: any) => void;
    onDelete: () => void;
    dragHandleProps?: any;
    isDragging?: boolean;
}

export function SortablePageItem(props: PageItemProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: props.page.id });
    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 50 : 1,
    };

    return (
        <div ref={setNodeRef} style={style}>
            <PageItemContent {...props} dragHandleProps={{ ...attributes, ...listeners }} isDragging={isDragging} />
        </div>
    );
}

function PageItemContent({
    page, isActive, isEditing, setEditingId, onClick, onUpdate, onDelete, dragHandleProps, isDragging
}: PageItemProps) {
    return (
        <div
            className={`group flex items-center gap-3 px-3 py-3.5 rounded-xl cursor-pointer transition-all relative border border-transparent ${isActive ? 'bg-primary/15 border-primary/10' : 'hover:bg-white/[0.04]'} ${isDragging ? 'scale-[1.05] shadow-2xl bg-[#2a241e] border-white/20 z-50' : ''}`}
            onClick={onClick}
            onDoubleClick={(e) => {
                e.stopPropagation();
                setEditingId(page.id);
            }}
        >
            <div {...dragHandleProps} className="opacity-0 group-hover:opacity-30 cursor-grab active:cursor-grabbing hover:opacity-100 transition-opacity">
                <GripVertical size={16} className="text-white" />
            </div>

            <FileText size={18} className={isActive ? 'text-primary' : 'text-white/10 group-hover:text-white/40'} />

            {isEditing ? (
                <input
                    autoFocus
                    className="flex-1 bg-transparent text-sm text-white outline-none border-b border-primary/40 py-0"
                    value={page.title || ''}
                    placeholder={`Página ${page.pageNumber}`}
                    onChange={(e) => onUpdate({ title: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') setEditingId(null); }}
                    onBlur={() => setEditingId(null)}
                />
            ) : (
                <span className={`flex-1 text-sm truncate ${isActive ? 'text-white font-bold' : 'text-white/40 group-hover:text-white/80'}`}>
                    {page.title || `Página ${page.pageNumber}`}
                </span>
            )}

            {page.isStarred && !isDragging && <Star size={14} className="fill-yellow-500/80 text-yellow-500/80" />}

            {!isEditing && !isDragging && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={(e) => { e.stopPropagation(); setEditingId(page.id); }} className="p-1 text-white/10 hover:text-white"><Pencil size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1 text-white/10 hover:text-red-400"><Trash2 size={14} /></button>
                </div>
            )}
        </div>
    );
}
