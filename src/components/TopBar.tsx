import React, { useState, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';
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
        theme, setTheme, toggleTheme, activeNotebookId, notebooks, updateNotebook,
        createNotebook, setShowFlashcards, setShowTodos, setShowPresentation,
        searchQuery, setSearchQuery, performSearch, toggleSidebar, sidebarOpen,
        settings
    } = useAppStore();

    const [showThemeSelector, setShowThemeSelector] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const activeNotebook = notebooks.find(n => n.id === activeNotebookId);
    const isElectron = !!(window as any).electron;

    const handleSearch = (value: string) => {
        setSearchQuery(value);
        if (value.trim()) performSearch(value);
    };

    const handleExport = async () => {
        const state = useAppStore.getState();
        const data = {
            notebooks: state.notebooks,
            pages: state.pages,
            flashcards: state.flashcards,
            todos: state.todos,
            settings: state.settings,
            theme: state.theme,
            version: '1.0.0',
            exportedAt: new Date().toISOString()
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cadernouni-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const content = event.target?.result as string;
                const json = JSON.parse(content);

                // Detection of full backup
                if (json.notebooks && Array.isArray(json.notebooks)) {
                    if (confirm('Atenção: A importação de um backup completo substituirá seus dados atuais. Deseja continuar?')) {
                        await useAppStore.getState().importData(json);
                        alert('Backup importado com sucesso!');
                        window.location.reload(); // Refresh to ensure all data is loaded correctly
                    }
                }
                // Detection of Japanese Flashcards format
                else if (json.deck && Array.isArray(json.deck.cards)) {
                    let nb = notebooks.find(n => n.title === json.deck.name);
                    if (!nb) {
                        nb = createNotebook(json.deck.name, '#ec4899', '#fdf2f8');
                    }
                    const formattedCards = json.deck.cards.map((c: any) => {
                        let frontText = c.front.kanji || c.front.kana;
                        if (c.front.kanji && c.front.kana && c.front.kanji !== c.front.kana) {
                            frontText = `${c.front.kanji} (${c.front.kana})`;
                        }
                        let backText = c.back.meaning_pt || c.back.meaning_en;
                        if (c.back.example) {
                            backText += `\n\nExemplo: ${c.back.example.sentence_ja}\n${c.back.example.sentence_pt}`;
                        }
                        return {
                            front: frontText,
                            back: backText,
                            notebookId: nb!.id,
                            pageId: '',
                            tags: c.tags || [],
                            category: c.category
                        };
                    });
                    useAppStore.getState().createMultipleFlashcards(formattedCards);
                    alert(`${formattedCards.length} flashcards importados com sucesso!`);
                } else {
                    alert('Formato de arquivo não reconhecido.');
                }
            } catch (err) {
                console.error('Failed to parse JSON:', err);
                alert('Erro ao importar arquivo JSON: O arquivo pode estar corrompido.');
            } finally {
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        };
        reader.readAsText(file);
    };

    const THEMES: { id: any, name: string; color: string }[] = [
        { id: 'snow', name: 'Neve', color: '#ffffff' },
        { id: 'pearl', name: 'Pérola', color: '#fdfcfb' },
        { id: 'light', name: 'Luz', color: '#f8f9fa' },
        { id: 'silver', name: 'Prata', color: '#eaeaea' },
        { id: 'nord', name: 'Nord', color: '#2e3440' },
        { id: 'graphite', name: 'Grafite', color: '#222222' },
        { id: 'dark', name: 'Noite', color: '#1a1b1e' },
        { id: 'midnight', name: 'Midnight', color: '#020617' },
        { id: 'obsidian', name: 'Obsidiana', color: '#09090b' },
        { id: 'oled', name: 'OLED', color: '#000000' },
    ];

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
                <AnimatePresence mode="wait">
                    {searchOpen ? (
                        <motion.div
                            key="search-input"
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 220, opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={settings.fluidUI ? { type: 'spring', stiffness: 400, damping: 30 } : { duration: 0.2 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}
                        >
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
                        </motion.div>
                    ) : (
                        <motion.button
                            key="search-button"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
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
                        </motion.button>
                    )}
                </AnimatePresence>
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
                        style={{
                            ...iconBtnStyle(C.faint),
                            width: 'auto',
                            padding: '0 10px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                        }}
                        onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.background = C.hover; }}
                        onMouseLeave={e => { e.currentTarget.style.color = C.faint; e.currentTarget.style.background = 'transparent'; }}
                    >
                        {btn.icon}
                        <span>{btn.title}</span>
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
            <div style={{ position: 'relative' }}>
                <button
                    className="electron-no-drag"
                    onClick={() => setShowThemeSelector(!showThemeSelector)}
                    style={iconBtnStyle(C.faint)}
                    onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.background = C.hover; }}
                    onMouseLeave={e => { e.currentTarget.style.color = C.faint; e.currentTarget.style.background = 'transparent'; }}
                >
                    {theme === 'light' || theme === 'sepia' || theme === 'snow' || theme === 'pearl' || theme === 'silver' ? <Sun size={16} /> : <Moon size={16} />}
                </button>

                <AnimatePresence>
                    {showThemeSelector && (
                        <>
                            <div
                                style={{ position: 'fixed', inset: 0, zIndex: 998 }}
                                onClick={() => setShowThemeSelector(false)}
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: -10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -10 }}
                                transition={settings.fluidUI ? { type: 'spring', stiffness: 450, damping: 25 } : { duration: 0.15 }}
                                style={{
                                    position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                                    width: '260px', background: C.bg, border: `1px solid ${C.border}`,
                                    borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                                    padding: '12px', zIndex: 999,
                                }}
                            >
                                <div style={{ fontSize: '11px', fontWeight: 700, color: C.faint, textTransform: 'uppercase', marginBottom: '10px', padding: '0 4px', letterSpacing: '0.5px' }}>
                                    Selecionar Tema
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                    {THEMES.map(t => (
                                        <button
                                            key={t.id}
                                            onClick={() => setTheme(t.id)}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                padding: '8px', borderRadius: '10px', border: `1.5px solid ${theme === t.id ? C.primary : 'transparent'}`,
                                                background: theme === t.id ? C.primaryDim : C.surface,
                                                cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left',
                                            }}
                                            onMouseEnter={e => { if (theme !== t.id) e.currentTarget.style.background = C.hover; }}
                                            onMouseLeave={e => { if (theme !== t.id) e.currentTarget.style.background = C.surface; }}
                                        >
                                            <div style={{ width: '18px', height: '18px', borderRadius: '4px', background: t.color, border: '1px solid rgba(128,128,128,0.2)' }} />
                                            <span style={{ fontSize: '13px', color: theme === t.id ? C.primary : C.text, fontWeight: theme === t.id ? 600 : 400 }}>{t.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </div>
        </header>
    );
}
