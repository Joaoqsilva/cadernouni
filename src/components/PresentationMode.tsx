import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { stripHtml } from '@/lib/utils';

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

export function PresentationMode() {
    const { showPresentation, setShowPresentation, activeNotebookId, getNotebookPages } = useAppStore();
    const [slideIdx, setSlideIdx] = useState(0);

    const pages = activeNotebookId ? getNotebookPages(activeNotebookId) : [];

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (!showPresentation) return;
            if (e.key === 'ArrowRight' || e.key === ' ') setSlideIdx(i => Math.min(pages.length - 1, i + 1));
            if (e.key === 'ArrowLeft') setSlideIdx(i => Math.max(0, i - 1));
            if (e.key === 'Escape') setShowPresentation(false);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [showPresentation, pages.length]);

    if (!showPresentation || pages.length === 0) return null;

    const currentPage = pages[slideIdx];

    return (
        <div className="fixed inset-0 z-[200] flex flex-col" style={{ background: C.bg }}>
            {/* Top bar */}
            <div className="flex items-center justify-between px-6 py-3" style={{ background: C.surface, borderBottom: `1px solid ${C.border}` }}>
                <span className="text-sm font-medium" style={{ color: C.text, fontSize: '1rem' }}>
                    {currentPage.title || `Página ${currentPage.pageNumber}`}
                </span>
                <div className="flex items-center gap-4">
                    <span className="text-sm" style={{ color: C.faint }}>
                        {slideIdx + 1} / {pages.length}
                    </span>
                    <button onClick={() => setShowPresentation(false)} className="btn-icon" style={{ color: C.muted }}>
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Slide */}
            <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
                <div
                    className="paper-texture lined-paper margin-line page-fold animate-fade-in-up"
                    key={slideIdx}
                    style={{
                        width: '900px',
                        minHeight: '600px',
                        maxHeight: '80vh',
                        overflow: 'auto',
                        borderRadius: '8px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
                        paddingLeft: '40px',
                    }}
                >
                    <div
                        className="tiptap-editor"
                        style={{ padding: '32px' }}
                        dangerouslySetInnerHTML={{ __html: currentPage.content || '<p style="color:var(--muted);font-style:italic;">Página em branco</p>' }}
                    />
                </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-center gap-6 py-4" style={{ borderTop: `1px solid ${C.border}` }}>
                <button
                    onClick={() => setSlideIdx(Math.max(0, slideIdx - 1))}
                    disabled={slideIdx === 0}
                    className="btn-icon disabled:opacity-30"
                    style={{ color: C.muted, width: 48, height: 48 }}
                >
                    <ChevronLeft size={28} />
                </button>
                {/* Progress */}
                <div className="flex gap-1.5">
                    {pages.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setSlideIdx(i)}
                            className="rounded-full transition-all"
                            style={{
                                width: i === slideIdx ? 20 : 8,
                                height: 8,
                                background: i === slideIdx ? C.primary : 'rgba(255,255,255,0.15)',
                            }}
                        />
                    ))}
                </div>
                <button
                    onClick={() => setSlideIdx(Math.min(pages.length - 1, slideIdx + 1))}
                    disabled={slideIdx === pages.length - 1}
                    className="btn-icon disabled:opacity-30"
                    style={{ color: C.muted, width: 48, height: 48 }}
                >
                    <ChevronRight size={28} />
                </button>
            </div>
        </div>
    );
}
