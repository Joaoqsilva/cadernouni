import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { PageEditor } from './PageEditor';
import { CornellEditor } from './CornellEditor';
import { JapaneseGridEditor } from './JapaneseGridEditor';
import { DrawingCanvas } from './DrawingCanvas';
import { SpiralBinding } from './SpiralBinding';
import {
    Layout, Brain, Plus, Sparkles, ArrowRight, Calendar, BookOpen, Zap,
    ArrowUpRight, Clock, Star, Target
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
    warning: '#F59E0B',
    success: '#10B981'
};

export function NotebookPage() {
    const {
        activeNotebookId, activePageId, pages, zoom, editorMode,
        currentPageIndex, getNotebookPages, settings,
        notebooks, setShowFlashcards
    } = useAppStore();

    const containerRef = useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = useState(0);

    useEffect(() => {
        if (!containerRef.current) return;
        const resizeObserver = new ResizeObserver((entries) => {
            if (entries[0]) setContainerWidth(entries[0].contentRect.width);
        });
        resizeObserver.observe(containerRef.current);
        return () => resizeObserver.disconnect();
    }, []);

    const notebookPages = activeNotebookId ? getNotebookPages(activeNotebookId) : [];
    const activePage = pages.find(p => p.id === activePageId);

    if (!activePage) {
        const pendingTodos = useAppStore.getState().todos.filter(t => !t.completed);
        const dueFlashcards = useAppStore.getState().flashcards.filter(f => !f.nextReview || new Date(f.nextReview) <= new Date());

        return (
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                background: C.bg,
                overflowY: 'auto',
                position: 'relative'
            }}>
                {/* Background Decoration */}
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: '400px',
                    background: `linear-gradient(180deg, ${C.primaryDim} 0%, transparent 100%)`,
                    pointerEvents: 'none', zIndex: 0
                }} />

                <div style={{
                    width: '100%',
                    maxWidth: '1200px',
                    margin: '0 auto',
                    padding: '3rem 5vw',
                    position: 'relative',
                    zIndex: 1
                }}>
                    {/* Header Section */}
                    <div style={{ marginBottom: '3rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '14px',
                                background: 'white', display: 'flex', alignItems: 'center',
                                justifyContent: 'center', fontSize: '24px', boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
                            }}>
                                📓
                            </div>
                            <div>
                                <h1 style={{ fontSize: '2rem', fontWeight: 800, color: C.text, letterSpacing: '-0.02em', margin: 0 }}>
                                    Olá, Estudante
                                </h1>
                                <p style={{ color: C.muted, fontSize: '1rem', fontWeight: 500, margin: 0 }}>
                                    Hoje é um ótimo dia para aprender algo novo.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Stats Row */}
                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '1.5rem', marginBottom: '3rem'
                    }}>
                        <StatCard
                            icon={<Brain size={20} color={C.primary} />}
                            label="Flashcards para hoje"
                            value={dueFlashcards.length}
                            color={C.primary}
                            action={() => setShowFlashcards(true)}
                        />
                        <StatCard
                            icon={<Target size={20} color={C.warning} />}
                            label="Tarefas Pendentes"
                            value={pendingTodos.length}
                            color={C.warning}
                            action={() => useAppStore.getState().setShowTodos(true)}
                        />
                        <StatCard
                            icon={<BookOpen size={20} color={C.success} />}
                            label="Total de Páginas"
                            value={pages.length}
                            color={C.success}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem' }}>
                        {/* Tasks Column */}
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Sparkles size={20} color={C.primary} /> Próximas Tarefas
                                </h2>
                                {pendingTodos.length > 0 && (
                                    <button
                                        onClick={() => useAppStore.getState().setShowTodos(true)}
                                        style={{ background: 'none', border: 'none', color: C.primary, fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                        Ver todas <ArrowRight size={14} />
                                    </button>
                                )}
                            </div>

                            {pendingTodos.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {pendingTodos.slice(0, 5).map(todo => (
                                        <div
                                            key={todo.id}
                                            style={{
                                                background: C.surface, border: `1px solid ${C.border}`, borderRadius: '16px',
                                                padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px',
                                                transition: 'transform 0.2s', cursor: 'pointer'
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'}
                                            onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
                                            onClick={() => useAppStore.getState().setShowTodos(true)}
                                        >
                                            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: C.primary }} />
                                            <div style={{ flex: 1 }}>
                                                <p style={{ margin: 0, fontWeight: 600, fontSize: '0.95rem' }}>{todo.text}</p>
                                                {todo.dueDate && (
                                                    <span style={{ fontSize: '0.75rem', color: C.faint, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                                                        <Clock size={12} /> {new Date(todo.dueDate).toLocaleDateString('pt-BR')}
                                                    </span>
                                                )}
                                            </div>
                                            <ArrowUpRight size={18} color={C.faint} />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderStyle: 'dashed', borderRadius: '24px', padding: '40px', textAlign: 'center' }}>
                                    <p style={{ color: C.faint, fontWeight: 500 }}>Nenhuma tarefa pendente agora. Bom trabalho!</p>
                                </div>
                            )}
                        </div>

                        {/* Recent Notebooks Column */}
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Layout size={20} color={C.muted} /> Cadernos Recentes
                            </h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {notebooks.slice(0, 4).map(nb => (
                                    <div
                                        key={nb.id}
                                        onClick={() => useAppStore.getState().setActiveNotebook(nb.id)}
                                        style={{
                                            background: C.surface, border: `1px solid ${C.border}`, borderRadius: '16px',
                                            padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px',
                                            cursor: 'pointer', transition: 'background 0.2s'
                                        }}
                                        className="hover:bg-hover"
                                        onMouseEnter={e => e.currentTarget.style.background = C.hover}
                                        onMouseLeave={e => e.currentTarget.style.background = C.surface}
                                    >
                                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: nb.color || C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800 }}>
                                            {nb.title.charAt(0)}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nb.title}</p>
                                            <p style={{ margin: 0, fontSize: '0.75rem', color: C.faint }}>{getNotebookPages(nb.id).length} páginas</p>
                                        </div>
                                        {nb.isStarred && <Star size={14} fill={C.warning} color={C.warning} />}
                                    </div>
                                ))}
                                <button
                                    onClick={() => useAppStore.getState().toggleSidebar()}
                                    style={{ width: '100%', padding: '12px', borderRadius: '16px', border: `1px solid ${C.border}`, background: 'transparent', color: C.muted, fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', marginTop: '8px' }}
                                >
                                    Ver todos os cadernos
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const isDual = settings.pageViewMode === 'dual';
    const leftPageIndex = isDual ? Math.floor(currentPageIndex / 2) * 2 : currentPageIndex;
    const rightPageIndex = leftPageIndex + 1;

    const leftPage = notebookPages[leftPageIndex];
    const rightPage = isDual ? notebookPages[rightPageIndex] : null;

    const notebookWidth = isDual ? (800 * 2 + 40) : 800;
    const padding = 40;
    const autoScale = containerWidth > 0 ? (containerWidth - padding) / notebookWidth : 1;
    const displayZoom = zoom * (isDual ? Math.min(1, autoScale) : 1);

    const renderPageContent = (page: any, index: number, side: 'left' | 'right' | 'single') => {
        if (!page) return (
            <div style={{
                width: 'var(--page-width)', height: 'var(--page-height)',
                background: 'rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', border: `1px dashed ${C.border}`, borderRadius: side === 'left' ? '8px 2px 2px 8px' : '2px 8px 8px 2px'
            }}>
                <p style={{ color: C.faint, fontSize: '0.9rem' }}>Fim do caderno</p>
            </div>
        );

        const foldClass = side === 'left' ? 'page-fold-right' : 'page-fold-left';

        return (
            <div
                className={`paper-texture ${foldClass} relative ${settings.pageStyle}-paper ${settings.showLineNumbers ? 'margin-line' : ''} ${settings.darkPaper ? 'dark-paper' : ''}`}
                style={{
                    width: 'var(--page-width)',
                    height: 'var(--page-height)',
                    overflow: 'hidden',
                    paddingLeft: side === 'right' || side === 'single' ? '40px' : '20px',
                    paddingRight: side === 'left' ? '40px' : '20px',
                    borderRadius: side === 'left' ? '8px 2px 2px 8px' : '2px 8px 8px 2px',
                    backgroundColor: 'var(--paper-bg)',
                    color: 'var(--paper-text)'
                }}
            >
                {editorMode === 'draw' && <DrawingCanvas pageId={page.id} />}
                {page.layout === 'cornell' ? (
                    <CornellEditor page={page} key={page.id} />
                ) : page.layout === 'japanese' ? (
                    <JapaneseGridEditor page={page} key={page.id} />
                ) : (
                    <PageEditor page={page} key={page.id} />
                )}
                <div
                    className={`absolute bottom-3 ${side === 'left' ? 'left-6' : 'right-6'} text-sm font-medium pointer-events-none`}
                    style={{ fontFamily: "'Caveat', cursive", color: 'var(--paper-text)', opacity: 0.5, fontSize: '1rem' }}
                >
                    {index + 1} / {notebookPages.length}
                </div>
            </div>
        );
    };

    return (
        <div
            ref={containerRef}
            className="flex-1 overflow-auto py-8 px-4"
            style={{
                background: 'var(--bg)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
            }}
            onWheel={e => {
                if (e.ctrlKey) {
                    e.preventDefault();
                    const delta = e.deltaY > 0 ? -0.1 : 0.1;
                    useAppStore.getState().setZoom(zoom + delta);
                }
            }}
        >
            <div
                className="relative animate-fade-in-up"
                style={{
                    transform: `scale(${displayZoom})`,
                    transformOrigin: 'center center',
                    transition: 'transform 200ms ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: 'auto'
                }}
            >
                <div
                    className="relative flex"
                    style={{
                        boxShadow: isDual ? `0 0 0 1px rgba(0,0,0,0.1), 0 12px 32px rgba(0,0,0,0.3)` : 'none',
                        borderRadius: '8px',
                        background: isDual ? C.surface : 'transparent'
                    }}
                >
                    {isDual ? (
                        <>
                            {renderPageContent(leftPage, leftPageIndex, 'left')}
                            <div style={{ width: 40, height: 'var(--page-height)', position: 'relative', background: 'rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'center' }}>
                                <SpiralBinding count={26} />
                            </div>
                            {renderPageContent(rightPage, rightPageIndex, 'right')}
                        </>
                    ) : (
                        <div className="relative" style={{ boxShadow: `0 0 0 1px rgba(0,0,0,0.1), 0 8px 24px rgba(0,0,0,0.25)`, borderRadius: '8px', overflow: 'hidden' }}>
                            <SpiralBinding count={26} />
                            {renderPageContent(activePage, currentPageIndex, 'single')}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, color, action }: { icon: React.ReactNode, label: string, value: number, color: string, action?: () => void }) {
    return (
        <div
            onClick={action}
            style={{
                background: C.surface, border: `1px solid ${C.border}`, borderRadius: '24px',
                padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px',
                cursor: action ? 'pointer' : 'default', transition: 'all 0.2s'
            }}
            className={action ? "hover:shadow-lg hover:-translate-y-1" : ""}
        >
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {icon}
            </div>
            <div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: C.faint, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
                <h3 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: C.text }}>{value}</h3>
            </div>
        </div>
    );
}
