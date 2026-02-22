import React from 'react';
import { useAppStore } from '@/store/useAppStore';
import { PageEditor } from './PageEditor';
import { CornellEditor } from './CornellEditor';
import { DrawingCanvas } from './DrawingCanvas';
import { SpiralBinding } from './SpiralBinding';

export function NotebookPage() {
    const {
        activeNotebookId, activePageId, pages, zoom, editorMode,
        currentPageIndex, getNotebookPages, settings
    } = useAppStore();

    const notebookPages = activeNotebookId ? getNotebookPages(activeNotebookId) : [];
    const activePage = pages.find(p => p.id === activePageId);

    if (!activePage) {
        const pendingTodos = useAppStore.getState().todos.filter(t => !t.completed);

        return (
            <div className="flex-1 flex flex-col items-center justify-center py-20 px-4" style={{ background: 'var(--bg)', color: 'var(--text-faint)', overflowY: 'auto' }}>
                <div className="text-center animate-fade-in-up mb-12">
                    <div className="text-6xl mb-4">📓</div>
                    <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text)' }}>
                        Bem-vindo ao CadernoUni
                    </h2>
                    <p className="text-sm" style={{ color: 'var(--text-faint)' }}>
                        Selecione um caderno ou veja suas tarefas pendentes abaixo
                    </p>
                </div>

                {pendingTodos.length > 0 ? (
                    <div className="w-full max-w-2xl animate-fade-in-up delay-100" style={{ animationDelay: '100ms' }}>
                        <div className="flex flex-col items-center mb-8 px-4 text-center">
                            <h3 className="text-xl font-bold flex items-center gap-2 mb-2" style={{ color: 'var(--text)' }}>
                                <span style={{ color: 'var(--primary)' }}>⚡</span> Tarefas Pendentes
                            </h3>
                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-dim text-primary border border-primary/10">
                                {pendingTodos.length} {pendingTodos.length === 1 ? 'pendente' : 'pendentes'}
                            </span>
                        </div>

                        <div className="flex flex-wrap justify-center gap-4">
                            {pendingTodos.slice(0, 6).map(todo => (
                                <div
                                    key={todo.id}
                                    style={{
                                        background: 'var(--surface)',
                                        border: '1px solid var(--border)',
                                        borderRadius: '16px',
                                        padding: '16px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '8px',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        cursor: 'pointer',
                                        width: '100%',
                                        maxWidth: '300px',
                                        flex: '1 1 280px'
                                    }}
                                    className="hover:shadow-xl hover:-translate-y-1 hover:border-primary group"
                                    onClick={() => useAppStore.getState().setShowTodos(true)}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="w-2 h-2 rounded-full mt-1.5" style={{ background: 'var(--primary)' }} />
                                        <span className="text-xs" style={{ color: 'var(--text-faint)' }}>
                                            {todo.dueDate ? new Date(todo.dueDate).toLocaleDateString('pt-BR') : 'Sem data'}
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium line-clamp-2" style={{ color: 'var(--text)' }}>
                                        {todo.text}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {pendingTodos.length > 6 && (
                            <button
                                onClick={() => useAppStore.getState().setShowTodos(true)}
                                className="w-full mt-6 py-3 rounded-xl border border-dashed border-border hover:border-primary hover:text-primary transition-all text-sm font-medium"
                            >
                                Ver todas as {pendingTodos.length} tarefas
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="text-center animate-fade-in-up delay-100" style={{ animationDelay: '100ms' }}>
                        <div className="text-4xl mb-3">✅</div>
                        <p className="text-sm" style={{ color: 'var(--text-faint)' }}>
                            Nenhuma tarefa pendente para hoje.
                        </p>
                    </div>
                )}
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
                {/* Page container with shadow */}
                <div
                    className="relative"
                    style={{
                        width: '800px',
                        boxShadow: `
              0 0 0 1px rgba(0,0,0,0.1),
              0 8px 24px rgba(0,0,0,0.25),
              0 16px 48px rgba(0,0,0,0.15)
            `,
                        borderRadius: '2px 8px 8px 2px',
                    }}
                >
                    {/* Spiral Binding */}
                    <SpiralBinding count={28} />

                    {/* Paper */}
                    <div
                        className={`paper-texture page-fold relative ${settings.pageStyle}-paper ${settings.showLineNumbers ? 'margin-line' : ''} ${settings.darkPaper ? 'dark-paper' : ''}`}
                        style={{
                            height: 'var(--page-height)',
                            overflow: 'hidden',
                            paddingLeft: '40px',
                            borderRadius: '2px 8px 8px 2px',
                        }}
                    >
                        {/* Drawing Canvas (overlay) */}
                        {editorMode === 'draw' && (
                            <DrawingCanvas pageId={activePage.id} />
                        )}

                        {/* Page Editor */}
                        {activePage.layout === 'cornell' ? (
                            <CornellEditor page={activePage} key={activePage.id} />
                        ) : (
                            <PageEditor page={activePage} key={activePage.id} />
                        )}

                        {/* Page Number */}
                        <div
                            className="absolute bottom-3 right-6 text-sm font-medium pointer-events-none"
                            style={{
                                fontFamily: "'Caveat', cursive",
                                color: 'var(--text-muted)',
                                fontSize: '1rem',
                            }}
                        >
                            {currentPageIndex + 1} / {notebookPages.length}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
