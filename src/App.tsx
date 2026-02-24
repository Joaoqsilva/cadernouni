import React, { useEffect, useState } from 'react';
import { useAppStore, initializeStore } from '@/store/useAppStore';

// Import in stages to find the error
const TopBar = React.lazy(() => import('@/components/TopBar').then(m => ({ default: m.TopBar })));
const Sidebar = React.lazy(() => import('@/components/Sidebar').then(m => ({ default: m.Sidebar })));
const NotebookPage = React.lazy(() => import('@/components/NotebookPage').then(m => ({ default: m.NotebookPage })));
const BottomToolbar = React.lazy(() => import('@/components/BottomToolbar').then(m => ({ default: m.BottomToolbar })));
const SearchResults = React.lazy(() => import('@/components/SearchResults').then(m => ({ default: m.SearchResults })));
const FlashcardsView = React.lazy(() => import('@/components/FlashcardsView').then(m => ({ default: m.FlashcardsView })));
const StudyGameView = React.lazy(() => import('@/components/StudyGameView').then(m => ({ default: m.StudyGameView })));
const TodosModal = React.lazy(() => import('@/components/TodosModal').then(m => ({ default: m.TodosModal })));
const Tutorial = React.lazy(() => import('@/components/Tutorial').then(m => ({ default: m.Tutorial })));
const PresentationMode = React.lazy(() => import('@/components/PresentationMode').then(m => ({ default: m.PresentationMode })));
const SettingsModal = React.lazy(() => import('@/components/SettingsModal').then(m => ({ default: m.SettingsModal })));

class ErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { hasError: boolean; error: string }
> {
    constructor(props: any) {
        super(props);
        this.state = { hasError: false, error: '' };
    }
    static getDerivedStateFromError(error: any) {
        return { hasError: true, error: String(error) };
    }
    componentDidCatch(error: any, info: any) {
        console.error('ErrorBoundary caught:', error, info);
    }
    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'var(--bg)', color: 'var(--text)', fontFamily: "'Inter', monospace", padding: 40,
                    flexDirection: 'column', gap: 16,
                }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>⚠️ Erro na renderização</h1>
                    <pre style={{ fontSize: '0.85rem', color: 'var(--muted)', maxWidth: '80%', overflow: 'auto', whiteSpace: 'pre-wrap' }}>
                        {this.state.error}
                    </pre>
                </div>
            );
        }
        return this.props.children;
    }
}

const FONT_FAMILIES = {
    'caveat': "'Caveat', cursive",
    'inter': "'Inter', sans-serif",
    'merriweather': "'Merriweather', serif",
    'lora': "'Lora', serif",
    'source-serif': "'Source Serif 4', serif",
    'roboto-mono': "'Roboto Mono', monospace",
    'jetbrains': "'JetBrains Mono', monospace",
};

const HUES: Record<string, number> = {
    blue: 216,
    purple: 260,
    green: 150,
    orange: 30,
    pink: 330,
    cyan: 190,
    red: 0,
    yellow: 45,
};

function GlobalStyles() {
    const settings = useAppStore(s => s.settings);
    const theme = useAppStore(s => s.theme);
    const hue = HUES[settings.accentColor] ?? 216;
    const fontFamily = FONT_FAMILIES[settings.editorFont] || FONT_FAMILIES.caveat;

    const isDark = theme === 'dark';

    // Build the dynamic palette variables
    // Light mode uses very light tinted backgrounds and dark text.
    // Dark mode uses very dark tinted backgrounds and bright text.
    const cssVars = (() => {
        switch (theme) {
            case 'midnight':
                return `
                    --bg: hsl(${hue}, 40%, 4%);
                    --surface: hsl(${hue}, 35%, 8%);
                    --hover: hsl(${hue}, 30%, 12%);
                    --border: hsl(${hue}, 20%, 18%);
                    --text: hsl(${hue}, 10%, 90%);
                    --muted: hsl(${hue}, 20%, 65%);
                    --text-faint: hsl(${hue}, 20%, 45%);
                    --primary: hsl(${hue}, 85%, 65%);
                    --primary-dim: hsla(${hue}, 85%, 65%, 0.15);
                    --danger: #EF4444;
                `;
            case 'dracula':
                return `
                    --bg: #282a36;
                    --surface: #44475a;
                    --hover: #4d5168;
                    --border: #6272a4;
                    --text: #f8f8f2;
                    --muted: #bfbfbf;
                    --text-faint: #6272a4;
                    --primary: hsl(${hue}, 85%, 65%);
                    --primary-dim: hsla(${hue}, 85%, 65%, 0.15);
                    --danger: #ff5555;
                `;
            case 'nord':
                return `
                    --bg: #2E3440;
                    --surface: #3B4252;
                    --hover: #434C5E;
                    --border: #4C566A;
                    --text: #ECEFF4;
                    --muted: #D8DEE9;
                    --text-faint: #A3BE8C;
                    --primary: hsl(${hue}, 60%, 65%);
                    --primary-dim: hsla(${hue}, 60%, 65%, 0.15);
                    --danger: #BF616A;
                `;
            case 'sepia':
                return `
                    --bg: #F4ECD8;
                    --surface: #E8DCC4;
                    --hover: #DBCDB0;
                    --border: #DBCDB0;
                    --text: #433422;
                    --muted: #7A6546;
                    --text-faint: #A69171;
                    --primary: hsl(${hue}, 60%, 55%);
                    --primary-dim: hsla(${hue}, 60%, 55%, 0.15);
                    --danger: #C24141;
                `;
            case 'snow':
                return `
                    --bg: #FFFFFF;
                    --surface: #F9F9F9;
                    --hover: #F2F2F2;
                    --border: #E8E8E8;
                    --text: #111111;
                    --muted: #666666;
                    --text-faint: #999999;
                    --primary: hsl(${hue}, 70%, 50%);
                    --primary-dim: hsla(${hue}, 70%, 50%, 0.12);
                    --danger: #EF4444;
                `;
            case 'pearl':
                return `
                    --bg: #FDFCFB;
                    --surface: #F5F4F1;
                    --hover: #EBEBEB;
                    --border: #E2E1DF;
                    --text: #222222;
                    --muted: #7A7A7A;
                    --text-faint: #AAAAAA;
                    --primary: hsl(${hue}, 65%, 45%);
                    --primary-dim: hsla(${hue}, 65%, 45%, 0.12);
                    --danger: #E03131;
                `;
            case 'oled':
                return `
                    --bg: #000000;
                    --surface: #0A0A0A;
                    --hover: #141414;
                    --border: #1F1F1F;
                    --text: #FFFFFF;
                    --muted: #A0A0A0;
                    --text-faint: #555555;
                    --primary: hsl(${hue}, 85%, 65%);
                    --primary-dim: hsla(${hue}, 85%, 65%, 0.2);
                    --danger: #FF4A4A;
                `;
            case 'obsidian':
                return `
                    --bg: #09090B;
                    --surface: #121214;
                    --hover: #1A1A1E;
                    --border: #27272A;
                    --text: #FAFAFA;
                    --muted: #A1A1AA;
                    --text-faint: #52525B;
                    --primary: hsl(${hue}, 80%, 65%);
                    --primary-dim: hsla(${hue}, 80%, 65%, 0.15);
                    --danger: #F87171;
                `;
            case 'silver':
                return `
                    --bg: #EAEAEA;
                    --surface: #DFDFDF;
                    --hover: #D5D5D5;
                    --border: #C8C8C8;
                    --text: #333333;
                    --muted: #686868;
                    --text-faint: #939393;
                    --primary: hsl(${hue}, 60%, 45%);
                    --primary-dim: hsla(${hue}, 60%, 45%, 0.15);
                    --danger: #D32F2F;
                `;
            case 'graphite':
                return `
                    --bg: #222222;
                    --surface: #2B2B2B;
                    --hover: #333333;
                    --border: #444444;
                    --text: #E0E0E0;
                    --muted: #999999;
                    --text-faint: #666666;
                    --primary: hsl(${hue}, 75%, 60%);
                    --primary-dim: hsla(${hue}, 75%, 60%, 0.15);
                    --danger: #EF5350;
                `;
            case 'dark':
                return `
                    --bg: hsl(${hue}, 12%, 8%);
                    --surface: hsl(${hue}, 14%, 12%);
                    --hover: hsl(${hue}, 14%, 16%);
                    --border: hsl(${hue}, 12%, 22%);
                    --text: hsl(${hue}, 10%, 90%);
                    --muted: hsl(${hue}, 10%, 65%);
                    --text-faint: hsl(${hue}, 10%, 45%);
                    --primary: hsl(${hue}, 85%, 65%);
                    --primary-dim: hsla(${hue}, 85%, 65%, 0.15);
                    --danger: #EF4444;
                `;
            case 'light':
            default:
                return `
                    --bg: hsl(${hue}, 20%, 98%);
                    --surface: hsl(${hue}, 20%, 95%);
                    --hover: hsl(${hue}, 20%, 90%);
                    --border: hsl(${hue}, 20%, 85%);
                    --text: hsl(${hue}, 20%, 15%);
                    --muted: hsl(${hue}, 20%, 40%);
                    --text-faint: hsl(${hue}, 20%, 55%);
                    --primary: hsl(${hue}, 70%, 50%);
                    --primary-dim: hsla(${hue}, 70%, 50%, 0.15);
                    --danger: #EF4444;
                `;
        }
    })();

    const isPaperDark = settings.darkPaper;
    const paperVars = isPaperDark ? `
        --paper-bg: hsl(${hue}, 12%, 10%);
        --paper-lines: hsl(${hue}, 10%, 20%);
        --paper-margin: hsla(0, 80%, 60%, 0.4);
        --paper-text: hsl(${hue}, 10%, 90%);
    ` : `
        --paper-bg: #f8f4ec;
        --paper-lines: #c8ddf0;
        --paper-margin: #e8a0a0;
        --paper-text: #3a2e24;
    `;

    return (
        <style>
            {`
                :root {
                    ${cssVars}
                    ${paperVars}
                    --line-height: ${settings.lineSpacing}px !important;
                }
                body, #root {
                    background: var(--bg);
                    color: var(--text);
                }
                .tiptap-editor {
                    font-family: ${fontFamily} !important;
                    font-size: ${settings.editorFontSize}px !important;
                    line-height: ${settings.lineSpacing}px !important;
                    color: var(--paper-text) !important;
                    white-space: pre-wrap !important;
                }
                .tiptap-editor.grid-snap-active {
                    font-family: 'Noto Sans JP', 'JetBrains Mono', monospace !important;
                    /* Centralização Horizontal: margem lateral + metade do espaço sobrando no primeiro quadrado */
                    padding-left: calc(var(--margin-left) + (var(--line-height) - 1ic) / 2) !important;
                    padding-top: var(--page-top-offset) !important;
                    font-variant-numeric: tabular-nums;
                    text-rendering: optimizeLegibility;
                    height: var(--page-height) !important;
                    overflow: hidden !important;
                }
                .tiptap-editor.grid-snap-active p {
                    /* Centralização Horizontal das letras seguintes via letter-spacing */
                    letter-spacing: calc(var(--line-height) - 1ic) !important;
                    margin: 0 !important;
                    display: block;
                    line-height: var(--line-height) !important;
                    min-height: var(--line-height) !important;
                    /* Centralização Vertical: ajuste fino baseado na métrica da fonte */
                    transform: translateY(0.5px); 
                    text-align: left;
                }
                .tiptap-editor.grid-snap-active h1,
                .tiptap-editor.grid-snap-active h2,
                .tiptap-editor.grid-snap-active h3 {
                    letter-spacing: normal !important;
                    padding-left: 0 !important;
                    line-height: 1.2 !important;
                }
                /* Regras gerais para todos os editores (importante para páginas normais) */
                .tiptap-editor:not(.grid-snap-active) p {
                    line-height: ${settings.lineSpacing}px !important;
                    min-height: ${settings.lineSpacing}px !important;
                }
                ${settings.reducedMotion ? `
                    *, *::before, *::after {
                        animation-duration: 0.01ms !important;
                        animation-iteration-count: 1 !important;
                        transition-duration: 0.01ms !important;
                        scroll-behavior: auto !important;
                    }
                ` : ''}
                /* Ruby / Furigana Styling (Novo Sistema de Spans) */
                .ruby-container {
                    position: relative;
                    display: inline-block;
                    vertical-align: baseline;
                    margin: 0 !important;
                    padding: 0 !important;
                    line-height: inherit !important;
                    /* Forçar a largura de exatamente 1 quadrado do grid */
                    width: 1ic !important;
                    /* Isolar do letter-spacing largo do grid */
                    letter-spacing: 0 !important;
                    text-align: center;
                }
                .ruby-base {
                    display: block;
                    width: 100%;
                    line-height: inherit;
                    letter-spacing: 0 !important;
                }
                .ruby-text {
                    position: absolute;
                    top: -16px; 
                    left: 50%;
                    transform: translateX(-50%);
                    font-size: 11px !important;
                    font-weight: 800;
                    color: var(--primary) !important;
                    white-space: nowrap;
                    line-height: 1 !important;
                    user-select: none;
                    pointer-events: none;
                    z-index: 50;
                    text-transform: lowercase;
                    font-family: 'Inter', sans-serif !important;
                    /* Garantir que as letras do romaji fiquem juntas */
                    letter-spacing: 0 !important;
                }

                /* Bubble Menu Styling */
                .bubble-menu {
                    display: flex;
                    background: var(--surface);
                    border: 1px solid var(--border);
                    border-radius: 12px;
                    padding: 4px;
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
                    backdrop-filter: blur(12px);
                    gap: 2px;
                    animation: floatIn 0.2s ease-out;
                }
                .bubble-menu button {
                    background: transparent;
                    border: none;
                    color: var(--muted);
                    padding: 6px 10px;
                    border-radius: 8px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 12px;
                    font-weight: 600;
                    transition: all 0.2s;
                    font-family: 'Inter', sans-serif;
                }
                .bubble-menu button:hover {
                    background: var(--hover);
                    color: var(--text);
                }
                .bubble-menu button.is-active {
                    color: var(--primary);
                    background: var(--primary-dim);
                }

                @keyframes floatIn {
                    from { opacity: 0; transform: translateY(10px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }

                @keyframes scaleIn {
                    from { opacity: 0; transform: scale(0.95) translateY(-10px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }
            `}
        </style>
    );
}

function AppContent() {
    const searchQuery = useAppStore(s => s.searchQuery);
    const activeNotebookId = useAppStore(s => s.activeNotebookId);
    const showFlashcards = useAppStore(s => s.showFlashcards);
    const showStudyGame = useAppStore(s => s.showStudyGame);

    return (
        <div className="flex flex-col h-screen w-screen overflow-hidden">
            <GlobalStyles />
            <React.Suspense fallback={<div style={{ height: 56, background: 'var(--surface)', borderBottom: '1px solid var(--border)' }} />}>
                <TopBar />
            </React.Suspense>
            {searchQuery && (
                <React.Suspense fallback={null}>
                    <SearchResults />
                </React.Suspense>
            )}
            <div className="flex flex-1 overflow-hidden">
                <React.Suspense fallback={<div style={{ width: 320, background: 'var(--bg)', borderRight: '1px solid var(--border)' }} />}>
                    <Sidebar />
                </React.Suspense>
                <React.Suspense fallback={
                    <div className="flex-1 flex items-center justify-center" style={{ background: 'var(--bg)', color: 'var(--text-faint)' }}>
                        <p>Carregando...</p>
                    </div>
                }>
                    {showStudyGame ? <StudyGameView /> : showFlashcards ? <FlashcardsView /> : <NotebookPage />}
                </React.Suspense>
            </div>
            {(activeNotebookId && !showFlashcards && !showStudyGame) && (
                <React.Suspense fallback={<div style={{ height: 48, background: 'var(--surface)', borderTop: '1px solid var(--border)' }} />}>
                    <BottomToolbar />
                </React.Suspense>
            )}
            <React.Suspense fallback={null}>
                <TodosModal />
                <Tutorial />
                <PresentationMode />
                <SettingsModal />
            </React.Suspense>
        </div>
    );
}

function App() {
    const [loading, setLoading] = useState(true);
    const [initError, setInitError] = useState<string | null>(null);

    useEffect(() => {
        initializeStore()
            .then(() => {
                setLoading(false);
            })
            .catch((err: any) => {
                console.error('Init error:', err);
                setInitError(String(err));
                setLoading(false);
            });
    }, []);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const store = useAppStore.getState();
            if (e.ctrlKey && e.key === 'k') e.preventDefault();
            if (e.key === 'ArrowLeft' && e.ctrlKey) { e.preventDefault(); store.prevPage(); }
            if (e.key === 'ArrowRight' && e.ctrlKey) { e.preventDefault(); store.nextPage(); }
            if (e.ctrlKey && e.key === 'd') { e.preventDefault(); store.setEditorMode(store.editorMode === 'write' ? 'draw' : 'write'); }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    if (loading) {
        return (
            <div style={{
                height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--bg)', color: 'var(--text)', fontFamily: "'Inter', sans-serif", fontSize: '1rem',
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📓</div>
                    <p style={{ fontWeight: 500 }}>Abrindo seu caderno...</p>
                </div>
            </div>
        );
    }

    if (initError) {
        return (
            <div style={{
                height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--bg)', color: 'var(--text)', fontFamily: "'Inter', monospace", padding: 40,
                flexDirection: 'column', gap: 16,
            }}>
                <h1 style={{ fontWeight: 600 }}>⚠️ Erro na inicialização</h1>
                <pre style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{initError}</pre>
            </div>
        );
    }

    return (
        <ErrorBoundary>
            <AppContent />
        </ErrorBoundary>
    );
}

export default App;
