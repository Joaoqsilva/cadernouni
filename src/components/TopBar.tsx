import React, { useState, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import {
    Search, Plus, BookOpen, Download, Upload, Moon, Sun,
    ChevronDown, ListTodo, Layers, Presentation, X, Menu
} from 'lucide-react';

const C = {
    bg: 'var(--bg)',
    surface: 'var(--surface)',
    hover: 'var(--hover)',
    border: 'var(--border)',
    text: 'var(--text)',
    muted: 'var(--muted)',
    faint: 'var(--text-faint)',
    primary: 'var(--primary)',
    primaryDim: 'var(--primary-dim)',
    danger: 'var(--danger)',
};

/* Reusable inline style for icon buttons */
const iconBtnStyle = (color: string): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 34, height: 34, borderRadius: 8, border: 'none',
    background: 'transparent', color, cursor: 'pointer',
    transition: 'all 0.2s ease', padding: 0, flexShrink: 0,
});

export function TopBar() {
    const {
        theme, toggleTheme, activeNotebookId, notebooks, updateNotebook,
        createNotebook, setShowFlashcards, setShowTodos, setShowPresentation,
        searchQuery, setSearchQuery, performSearch, toggleSidebar, sidebarOpen
    } = useAppStore();

    const [searchOpen, setSearchOpen] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const activeNotebook = notebooks.find(n => n.id === activeNotebookId);
    const isElectron = !!(window as any).electron;

    const handleSearch = (value: string) => {
        setSearchQuery(value);
        if (value.trim()) performSearch(value);
    };

    const handleNewNotebook = () => {
        const colors = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6', '#06b6d4'];
        const colorBgs = ['#eef2ff', '#fdf2f8', '#f0fdfa', '#fffbeb', '#f5f3ff', '#ecfeff'];
        const idx = notebooks.length % colors.length;
        createNotebook(`Caderno ${notebooks.length + 1}`, colors[idx], colorBgs[idx]);
    };

    const handleExport = async () => {
        console.log('Export not implemented yet');
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        console.log('Import not implemented yet');
    };

    return (
        <header
            className="electron-drag"
            style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: `0 ${isElectron ? '140px' : '20px'} 0 20px`, height: '56px', flexShrink: 0,
                position: 'relative', zIndex: 50,
                background: C.bg, borderBottom: `1px solid ${C.border}`,
                fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
            }}
        >
            {/* Sidebar toggle */}
            <button
                onClick={toggleSidebar}
                className="electron-no-drag"
                style={iconBtnStyle(C.muted)}
                onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.background = C.hover; }}
                onMouseLeave={e => { e.currentTarget.style.color = C.muted; e.currentTarget.style.background = 'transparent'; }}
            >
                <Menu size={18} />
            </button>

            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '8px' }}>
                <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>📓</span>
                <span style={{ fontWeight: 600, fontSize: '0.95rem', color: C.text, letterSpacing: '0.02em' }}>
                    CadernoUni
                </span>
            </div>

            {/* Divider */}
            <div style={{ width: 1, height: 20, background: C.border, margin: '0 4px', flexShrink: 0 }} />

            {/* Active notebook title */}
            {activeNotebook && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: activeNotebook.color, flexShrink: 0 }} />
                    <input
                        className="electron-no-drag"
                        style={{
                            background: 'transparent', border: 'none', outline: 'none',
                            fontSize: '0.875rem', fontWeight: 500, color: C.text,
                            borderRadius: 4, padding: '2px 4px',
                            minWidth: 120, maxWidth: 300,
                            width: `${Math.max(120, (activeNotebook.title.length + 1) * 8)}px`,
                            transition: 'background 0.2s ease', fontFamily: 'inherit',
                        }}
                        value={activeNotebook.title}
                        onChange={e => updateNotebook(activeNotebook.id, { title: e.target.value })}
                        onKeyDown={e => e.stopPropagation()}
                        onClick={e => e.stopPropagation()}
                        onFocus={e => (e.currentTarget.style.background = C.hover)}
                        onBlur={e => (e.currentTarget.style.background = 'transparent')}
                        placeholder="Nome do Caderno"
                    />
                </div>
            )}

            {/* Spacer */}
            <div style={{ flex: 1 }} />

            {/* Search */}
            <div style={{ position: 'relative' }}>
                {searchOpen ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                            ref={searchRef}
                            autoFocus
                            className="electron-no-drag"
                            style={{
                                background: C.surface, border: `1px solid ${C.border}`,
                                borderRadius: 8, padding: '6px 12px', fontSize: '0.875rem',
                                color: C.text, width: 220, outline: 'none',
                                transition: 'border-color 0.2s ease', fontFamily: 'inherit',
                            }}
                            placeholder="Buscar em tudo... (Ctrl+K)"
                            value={searchQuery}
                            onChange={e => handleSearch(e.target.value)}
                            onFocus={e => (e.currentTarget.style.borderColor = C.primary)}
                            onBlur={e => { e.currentTarget.style.borderColor = C.border; if (!searchQuery) setSearchOpen(false); }}
                            onKeyDown={e => { if (e.key === 'Escape') { setSearchQuery(''); setSearchOpen(false); } }}
                        />
                        <button
                            className="electron-no-drag"
                            onClick={() => { setSearchQuery(''); setSearchOpen(false); }}
                            style={{ ...iconBtnStyle(C.muted), width: 28, height: 28 }}
                            onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.background = C.hover; }}
                            onMouseLeave={e => { e.currentTarget.style.color = C.muted; e.currentTarget.style.background = 'transparent'; }}
                        >
                            <X size={14} />
                        </button>
                    </div>
                ) : (
                    <button
                        className="electron-no-drag"
                        onClick={() => setSearchOpen(true)}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '6px 12px', borderRadius: 8, fontSize: '0.75rem',
                            color: C.faint, background: C.surface,
                            border: `1px solid ${C.border}`, cursor: 'pointer',
                            transition: 'all 0.2s ease', fontFamily: 'inherit',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.muted; }}
                        onMouseLeave={e => { e.currentTarget.style.background = C.surface; e.currentTarget.style.color = C.faint; }}
                    >
                        <Search size={13} />
                        <span>Buscar</span>
                        <kbd style={{ marginLeft: 8, padding: '2px 6px', borderRadius: 4, fontSize: 10, background: 'rgba(255,255,255,0.06)' }}>⌘K</kbd>
                    </button>
                )}
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {[
                    { action: () => setShowTodos(true), icon: <ListTodo size={16} />, title: 'Tarefas' },
                    { action: () => setShowFlashcards(true), icon: <Layers size={16} />, title: 'Flashcards' },
                    { action: () => setShowPresentation(true), icon: <Presentation size={16} />, title: 'Apresentação' },
                ].map((btn, i) => (
                    <button
                        key={i}
                        className="electron-no-drag"
                        onClick={btn.action}
                        title={btn.title}
                        style={iconBtnStyle(C.faint)}
                        onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.background = C.hover; }}
                        onMouseLeave={e => { e.currentTarget.style.color = C.faint; e.currentTarget.style.background = 'transparent'; }}
                    >
                        {btn.icon}
                    </button>
                ))}
            </div>



            {/* Export/Import */}
            <button
                className="electron-no-drag"
                onClick={handleExport} title="Exportar"
                style={iconBtnStyle(C.faint)}
                onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.background = C.hover; }}
                onMouseLeave={e => { e.currentTarget.style.color = C.faint; e.currentTarget.style.background = 'transparent'; }}
            >
                <Download size={15} />
            </button>
            <button
                className="electron-no-drag"
                onClick={() => fileInputRef.current?.click()} title="Importar"
                style={iconBtnStyle(C.faint)}
                onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.background = C.hover; }}
                onMouseLeave={e => { e.currentTarget.style.color = C.faint; e.currentTarget.style.background = 'transparent'; }}
            >
                <Upload size={15} />
            </button>
            <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />

            {/* Theme toggle */}
            <button
                className="electron-no-drag"
                onClick={toggleTheme}
                style={iconBtnStyle(C.faint)}
                onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.background = C.hover; }}
                onMouseLeave={e => { e.currentTarget.style.color = C.faint; e.currentTarget.style.background = 'transparent'; }}
            >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
        </header>
    );
}
