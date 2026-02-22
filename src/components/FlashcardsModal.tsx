import React, { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { X, RotateCcw, Trash2, Download } from 'lucide-react';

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

export function FlashcardsModal() {
    const { showFlashcards, setShowFlashcards, flashcards, deleteFlashcard, notebooks } = useAppStore();
    const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
    const [currentIdx, setCurrentIdx] = useState(0);

    if (!showFlashcards) return null;

    const toggleFlip = (id: string) => {
        const next = new Set(flippedCards);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setFlippedCards(next);
    };

    const handleExportAnki = () => {
        const data = flashcards.map(f => ({ front: f.front, back: f.back, notebookId: f.notebookId }));
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'flashcards-anki.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="modal-overlay" onClick={() => setShowFlashcards(false)}>
            <div className="modal-content" style={{ maxWidth: '640px', padding: '28px 32px' }} onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold" style={{ color: C.text }}>
                        📇 Flashcards
                    </h2>
                    <div className="flex items-center gap-2">
                        <button onClick={handleExportAnki} className="btn-ghost text-xs flex items-center gap-1">
                            <Download size={14} /> Exportar JSON
                        </button>
                        <button onClick={() => setShowFlashcards(false)} className="btn-icon">
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {flashcards.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-4xl mb-3">📚</p>
                        <p className="text-sm" style={{ color: C.muted }}>
                            Nenhum flashcard criado ainda.
                        </p>
                        <p className="text-xs mt-1" style={{ color: C.faint }}>
                            Selecione texto no editor e clique em "Criar Flashcard"
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Card View */}
                        {flashcards.length > 0 && (
                            <div
                                className="flashcard mx-auto"
                                style={{ width: '100%', height: '200px', perspective: '1000px' }}
                                onClick={() => toggleFlip(flashcards[currentIdx].id)}
                            >
                                <div className="flashcard-inner relative w-full h-full"
                                    style={{
                                        transition: 'transform 0.6s',
                                        transformStyle: 'preserve-3d',
                                        transform: flippedCards.has(flashcards[currentIdx].id) ? 'rotateY(180deg)' : 'rotateY(0deg)',
                                    }}>
                                    <div className="absolute inset-0 rounded-xl p-6 flex items-center justify-center text-center"
                                        style={{
                                            background: C.primaryDim,
                                            backfaceVisibility: 'hidden',
                                            color: C.text,
                                            fontSize: '1.1rem',
                                            fontWeight: 500,
                                            border: `1px solid ${C.border}`,
                                        }}>
                                        {flashcards[currentIdx].front}
                                    </div>
                                    <div className="absolute inset-0 rounded-xl p-6 flex items-center justify-center text-center"
                                        style={{
                                            background: '#1E2936',
                                            backfaceVisibility: 'hidden',
                                            transform: 'rotateY(180deg)',
                                            color: '#6BA3FF',
                                            fontSize: '1.1rem',
                                            fontWeight: 500,
                                            border: `1px solid rgba(76,141,255,0.2)`,
                                        }}>
                                        {flashcards[currentIdx].back}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Navigation */}
                        <div className="flex items-center justify-center gap-4">
                            <button
                                onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
                                disabled={currentIdx === 0}
                                className="btn-ghost disabled:opacity-30"
                            >
                                ← Anterior
                            </button>
                            <span className="text-sm" style={{ color: C.faint }}>
                                {currentIdx + 1} / {flashcards.length}
                            </span>
                            <button
                                onClick={() => setCurrentIdx(Math.min(flashcards.length - 1, currentIdx + 1))}
                                disabled={currentIdx === flashcards.length - 1}
                                className="btn-ghost disabled:opacity-30"
                            >
                                Próximo →
                            </button>
                        </div>

                        {/* List */}
                        <div className="max-h-48 overflow-y-auto space-y-1 mt-4">
                            {flashcards.map((card, idx) => (
                                <div key={card.id}
                                    className="flex items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer"
                                    onClick={() => setCurrentIdx(idx)}
                                    style={{ background: idx === currentIdx ? C.hover : 'transparent' }}
                                    onMouseEnter={e => { if (idx !== currentIdx) e.currentTarget.style.background = C.hover; }}
                                    onMouseLeave={e => { if (idx !== currentIdx) e.currentTarget.style.background = 'transparent'; }}
                                >
                                    <span className="text-xs" style={{ color: C.faint }}>{idx + 1}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm truncate" style={{ color: C.text }}>{card.front}</p>
                                    </div>
                                    <button
                                        onClick={e => { e.stopPropagation(); deleteFlashcard(card.id); }}
                                        className="btn-icon opacity-40 hover:opacity-100"
                                        style={{ width: 28, height: 28 }}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
