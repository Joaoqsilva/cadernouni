import React from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Search, FileText, X } from 'lucide-react';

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

export function SearchResults() {
    const { searchResults, searchQuery, setSearchQuery, performSearch, setActiveNotebook, setActivePage } = useAppStore();

    if (!searchQuery || searchResults.length === 0) return null;

    const handleResultClick = (result: typeof searchResults[0]) => {
        setActiveNotebook(result.notebookId);
        setTimeout(() => setActivePage(result.pageId), 100);
        setSearchQuery('');
        performSearch('');
    };

    return (
        <div className="absolute top-14 right-4 w-96 max-h-[80vh] flex flex-col rounded-xl shadow-2xl z-[100] animate-scale-in"
            style={{ background: C.bg, border: `1px solid ${C.border}`, overflow: 'hidden' }}>

            {/* Header */}
            <div className="p-3.5 border-b flex items-center justify-between" style={{ borderColor: C.border, background: C.surface }}>
                <span className="text-sm font-semibold tracking-wide" style={{ color: C.text }}>
                    {searchQuery === '#favoritos' ? `Favoritas (${searchResults.length})` : searchQuery === '#recentes' ? `Recentes (${searchResults.length})` : `${searchResults.length} resultado${searchResults.length !== 1 ? 's' : ''} para "${searchQuery}"`}
                </span>
                <button onClick={() => { setSearchQuery(''); performSearch(''); }} className="btn-icon" style={{ width: 26, height: 26, color: C.muted, background: C.bg }}>
                    <X size={15} />
                </button>
            </div>

            {/* Scrollable Results List */}
            <div className="p-4 flex flex-col gap-3 overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(80vh - 60px)' }}>
                {searchResults.map(result => (
                    <button
                        key={result.pageId}
                        onClick={() => handleResultClick(result)}
                        style={{
                            width: '100%', textAlign: 'left', padding: '16px',
                            display: 'flex', flexDirection: 'column', gap: '12px',
                            background: C.surface,
                            borderRadius: '14px',
                            border: `1px solid ${C.border}`,
                            transition: 'all 0.2s ease',
                            cursor: 'pointer',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.borderColor = C.primary;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.borderColor = C.border;
                            e.currentTarget.style.transform = 'none';
                            e.currentTarget.style.boxShadow = 'none';
                        }}
                    >
                        {/* Top Area: Icon and Titles */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
                            {/* Icon */}
                            <div style={{
                                width: '36px', height: '36px', borderRadius: '10px',
                                background: C.primaryDim, color: C.primary,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <FileText size={18} strokeWidth={2.5} />
                            </div>

                            {/* Title Block */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: 0 }}>
                                <h4 style={{
                                    fontSize: '14px', fontWeight: 600, color: C.text, margin: 0,
                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                }}>
                                    {result.pageTitle}
                                </h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.8 }}>
                                    <span style={{
                                        fontSize: '10px', fontWeight: 700, color: C.muted,
                                        textTransform: 'uppercase', letterSpacing: '0.5px',
                                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                    }}>
                                        {result.notebookTitle}
                                    </span>
                                    <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: C.border }} />
                                    <span style={{ fontSize: '11px', fontWeight: 600, color: C.muted, whiteSpace: 'nowrap' }}>
                                        Pág {result.pageNumber}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Snippet Area */}
                        {result.snippet && result.snippet.trim().length > 0 && result.snippet.trim() !== '=' && (
                            <div style={{
                                width: '100%', padding: '10px 12px',
                                background: 'rgba(0,0,0,0.02)',
                                borderRadius: '8px', border: `1px solid ${C.border}`,
                                marginTop: '2px'
                            }}>
                                <p style={{
                                    fontSize: '12.5px', color: C.text, opacity: 0.75, margin: 0,
                                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden', lineHeight: '1.5'
                                }}>
                                    {result.snippet}
                                </p>
                            </div>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
