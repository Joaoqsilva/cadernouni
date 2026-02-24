import React, { useState, useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Plus, X, Save, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Page } from '@/types';

interface GridCellData {
    char: string;
    furigana: string;
}

interface JapaneseGridData {
    cells: Record<string, GridCellData>;
}

export function JapaneseGridEditor({ page }: { page: Page }) {
    const { updatePage, editorMode, settings } = useAppStore();
    const lineSpacing = settings.lineSpacing || 28;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCell, setSelectedCell] = useState<string | null>(null);
    const [inputChar, setInputChar] = useState('');
    const [inputFurigana, setInputFurigana] = useState('');

    const gridData = useMemo<JapaneseGridData>(() => {
        try {
            return page.content ? JSON.parse(page.content) : { cells: {} };
        } catch (e) {
            return { cells: {} };
        }
    }, [page.content]);

    const rows = 26; // Match SpiralBinding
    const cols = Math.floor(720 / lineSpacing); // Fit in 800px width (720px usable)

    const handleOpenModal = (row: number, col: number) => {
        if (editorMode !== 'write') return;
        const key = `${row}-${col}`;
        const existing = gridData.cells[key];
        setSelectedCell(key);
        setInputChar(existing?.char || '');
        setInputFurigana(existing?.furigana || '');
        setIsModalOpen(true);
    };

    const handleGridClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (editorMode !== 'write') return;
        const cellNode = (e.target as HTMLElement).closest('[data-cell-key]');
        if (cellNode) {
            const key = cellNode.getAttribute('data-cell-key');
            if (key) {
                const [r, c] = key.split('-').map(Number);
                handleOpenModal(r, c);
            }
        }
    };

    const handleSave = () => {
        if (!selectedCell) return;

        const newCells = { ...gridData.cells };
        if (inputChar.trim()) {
            newCells[selectedCell] = {
                char: inputChar.trim(),
                furigana: inputFurigana.trim()
            };
        } else {
            delete newCells[selectedCell];
        }

        updatePage(page.id, { content: JSON.stringify({ cells: newCells }) });
        setIsModalOpen(false);
    };

    const handleDelete = () => {
        if (!selectedCell) return;
        const newCells = { ...gridData.cells };
        delete newCells[selectedCell];
        updatePage(page.id, { content: JSON.stringify({ cells: newCells }) });
        setIsModalOpen(false);
    };

    return (
        <div
            onClick={handleGridClick}
            style={{
                width: 'calc(100% - 40px)',
                height: '100%',
                marginLeft: '40px', // Offset from the 40px padding in NotebookPage to reach 80px margin
                marginTop: '20px', // Match var(--page-top-offset)
                position: 'relative',
                display: 'grid',
                gridTemplateRows: `repeat(${rows}, ${lineSpacing}px)`, // Match var(--line-height)
                gridAutoFlow: 'column',
                gap: '0',
            }}
        >
            {/* Render Grid Cells */}
            {Array.from({ length: rows }).map((_, r) => (
                <div key={r} style={{ display: 'flex', height: lineSpacing }}>
                    {Array.from({ length: cols }).map((_, c) => {
                        const key = `${r}-${c}`;
                        const cell = gridData.cells[key];
                        return (
                            <div
                                key={key}
                                data-cell-key={key}
                                style={{
                                    width: lineSpacing,
                                    height: lineSpacing,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    position: 'relative',
                                    cursor: editorMode === 'write' ? 'pointer' : 'default',
                                    border: '1px solid transparent',
                                }}
                                className="group"
                            >
                                {cell ? (
                                    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                        {cell.furigana && (
                                            <span style={{
                                                position: 'absolute',
                                                top: -lineSpacing * 0.4,
                                                fontSize: `${Math.max(8, lineSpacing * 0.35)}px`,
                                                fontWeight: 800,
                                                color: 'var(--primary)',
                                                letterSpacing: 0,
                                                whiteSpace: 'nowrap',
                                                pointerEvents: 'none',
                                                zIndex: 1
                                            }}>
                                                {cell.furigana}
                                            </span>
                                        )}
                                        <span style={{
                                            fontSize: `${lineSpacing * 0.6}px`,
                                            fontFamily: "'Noto Sans JP', sans-serif",
                                            color: 'var(--paper-text)',
                                            lineHeight: 1,
                                            marginTop: cell.furigana ? lineSpacing * 0.1 : 0
                                        }}>
                                            {cell.char}
                                        </span>
                                    </div>
                                ) : (
                                    editorMode === 'write' && (
                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Plus size={12} />
                                        </div>
                                    )
                                )}
                            </div>
                        );
                    })}
                </div>
            ))}

            {/* Modal Overlay */}
            <AnimatePresence>
                {isModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0,0,0,0.4)',
                            backdropFilter: 'blur(4px)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 10000,
                        }}
                        onClick={() => setIsModalOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            style={{
                                background: 'var(--surface)',
                                padding: '32px',
                                borderRadius: '24px',
                                width: '360px',
                                boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                                border: '1px solid var(--border)',
                                position: 'relative'
                            }}
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 800, color: 'var(--text)' }}>
                                Editar Caractere
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '8px', letterSpacing: '1px' }}>
                                        Personagem (Hiragana/Kanji)
                                    </label>
                                    <input
                                        autoFocus
                                        value={inputChar}
                                        onChange={e => setInputChar(e.target.value)}
                                        placeholder="ex: あ"
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            borderRadius: '12px',
                                            background: 'var(--bg)',
                                            border: '1px solid var(--border)',
                                            color: 'var(--text)',
                                            fontSize: '1.2rem',
                                            outline: 'none'
                                        }}
                                        onKeyDown={e => e.key === 'Enter' && handleSave()}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '8px', letterSpacing: '1px' }}>
                                        Furigana (Romaji)
                                    </label>
                                    <input
                                        value={inputFurigana}
                                        onChange={e => setInputFurigana(e.target.value)}
                                        placeholder="ex: a"
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            borderRadius: '12px',
                                            background: 'var(--bg)',
                                            border: '1px solid var(--border)',
                                            color: 'var(--text)',
                                            fontSize: '1rem',
                                            outline: 'none'
                                        }}
                                        onKeyDown={e => e.key === 'Enter' && handleSave()}
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                                    <button
                                        onClick={handleDelete}
                                        style={{
                                            flex: 1,
                                            padding: '12px',
                                            borderRadius: '12px',
                                            border: '1px solid var(--border)',
                                            background: 'transparent',
                                            color: 'var(--danger)',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px'
                                        }}
                                    >
                                        <Trash2 size={16} /> Excluir
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        style={{
                                            flex: 2,
                                            padding: '12px',
                                            borderRadius: '12px',
                                            border: 'none',
                                            background: 'var(--primary)',
                                            color: 'white',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px'
                                        }}
                                    >
                                        <Save size={16} /> Salvar
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={() => setIsModalOpen(false)}
                                style={{
                                    position: 'absolute',
                                    top: '20px',
                                    right: '20px',
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--text-muted)',
                                    cursor: 'pointer'
                                }}
                            >
                                <X size={20} />
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
