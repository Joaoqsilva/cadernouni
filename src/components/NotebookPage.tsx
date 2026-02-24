import React from 'react';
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
                    padding: '60px 40px',
                    position: 'relative',
                    zIndex: 1
                }}>
                    {/* Header Section */}
                    <div style={{ marginBottom: '48px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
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
                        gap: '20px', marginBottom: '48px'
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

                    <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '40px' }}>
                        {/* Tasks Column */}
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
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

    return (
        <div
            className="flex-1 overflow-auto flex justify-center py-8 px-4"
            style={{ background: 'var(--bg)' }}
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
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top center',
                    transition: 'transform 200ms ease',
                }}
            >
                <div
                    className="relative"
                    style={{
                        width: '800px',
                        boxShadow: `0 0 0 1px rgba(0,0,0,0.1), 0 8px 24px rgba(0,0,0,0.25), 0 16px 48px rgba(0,0,0,0.15)`,
                        borderRadius: '2px 8px 8px 2px',
                        overflow: 'hidden',
                    }}
                >
                    <SpiralBinding count={26} />
                    <div
                        className={`paper-texture page-fold relative ${settings.pageStyle}-paper ${settings.showLineNumbers ? 'margin-line' : ''} ${settings.darkPaper ? 'dark-paper' : ''}`}
                        style={{
                            height: 'var(--page-height)',
                            overflow: 'hidden',
                            paddingLeft: '40px',
                            borderRadius: '2px 8px 8px 2px',
                        }}
                    >
                        {editorMode === 'draw' && <DrawingCanvas pageId={activePage.id} />}
                        {activePage.layout === 'cornell' ? (
                            <CornellEditor page={activePage} key={activePage.id} />
                        ) : activePage.layout === 'japanese' ? (
                            <JapaneseGridEditor page={activePage} key={activePage.id} />
                        ) : (
                            <PageEditor page={activePage} key={activePage.id} />
                        )}
                        <div
                            className="absolute bottom-3 right-6 text-sm font-medium pointer-events-none"
                            style={{ fontFamily: "'Caveat', cursive", color: 'var(--paper-text)', opacity: 0.5, fontSize: '1rem' }}
                        >
                            {currentPageIndex + 1} / {notebookPages.length}
                        </div>
                    </div>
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
