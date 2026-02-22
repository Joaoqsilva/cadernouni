import { create } from 'zustand';
import type { AppState, Notebook, Page, PageLayout, Section, SearchResult, UndoEntry, ThemeMode, EditorMode, DrawingTool, Flashcard, TodoItem, UserSettings } from '@/types';

const DEFAULT_SETTINGS: UserSettings = {
    editorFont: 'caveat',
    editorFontSize: 20,
    accentColor: 'blue',
    pageStyle: 'lined',
    showLineNumbers: false,
    spellCheck: true,
    autoSave: true,
    sidebarWidth: 320,
    lineSpacing: 32,
    reducedMotion: false,
    darkPaper: false,
};
import { generateId, stripHtml } from '@/lib/utils';
import { saveNotebooks, savePages, savePage, saveFlashcards, saveTodos, saveSetting, loadNotebooks, loadPages, loadFlashcards, loadTodos, loadSetting } from '@/lib/db';

const DEFAULT_NOTEBOOKS: Notebook[] = [
    {
        id: generateId(),
        title: 'Cálculo I',
        color: '#3b82f6',
        colorBg: '#dbeafe',
        sections: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: generateId(),
        title: 'Física Quântica',
        color: '#a855f7',
        colorBg: '#f3e8ff',
        sections: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: generateId(),
        title: 'História do Brasil',
        color: '#22c55e',
        colorBg: '#dcfce7',
        sections: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];

export const useAppStore = create<AppState>()((set, get) => ({
    // Theme
    theme: 'light',
    setTheme: (theme: ThemeMode) => {
        set({ theme });
        document.documentElement.setAttribute('data-theme', theme);
        saveSetting('theme', theme);
    },
    toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        get().setTheme(newTheme);
    },

    // Notebooks
    notebooks: [],
    activeNotebookId: null,
    setActiveNotebook: (id: string) => {
        set({ activeNotebookId: id, currentPageIndex: 0 });
        const pages = get().getNotebookPages(id);
        if (pages.length > 0) {
            set({ activePageId: pages[0].id });
        } else {
            // Create first page automatically
            const page = get().createPage(id);
            set({ activePageId: page.id });
        }
    },
    createNotebook: (title: string, color: string, colorBg: string) => {
        const notebook: Notebook = {
            id: generateId(),
            title,
            color,
            colorBg,
            icon: 'Book',
            isStarred: false,
            tags: [],
            sections: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const notebooks = [...get().notebooks, notebook];
        set({ notebooks });
        saveNotebooks(notebooks);
        return notebook;
    },
    updateNotebook: (id: string, updates: Partial<Notebook>) => {
        const notebooks = get().notebooks.map(n =>
            n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
        );
        set({ notebooks });
        saveNotebooks(notebooks);
    },
    deleteNotebook: (id: string) => {
        const notebooks = get().notebooks.filter(n => n.id !== id);
        const pages = get().pages.filter(p => p.notebookId !== id);
        const flashcards = get().flashcards.filter(f => f.notebookId !== id);
        set({
            notebooks,
            pages,
            flashcards,
            activeNotebookId: notebooks.length > 0 ? notebooks[0].id : null,
        });
        saveNotebooks(notebooks);
        savePages(pages);
        saveFlashcards(flashcards);
    },

    // Pages
    pages: [],
    activePageId: null,
    setActivePage: (id: string) => {
        set({ activePageId: id });
        const page = get().pages.find(p => p.id === id);
        if (page) {
            const contextPages = get().pages
                .filter(p => p.notebookId === page.notebookId && p.sectionId === page.sectionId)
                .sort((a, b) => a.pageNumber - b.pageNumber);
            const idx = contextPages.findIndex(p => p.id === id);
            if (idx >= 0) set({ currentPageIndex: idx });
        }
    },
    createPage: (notebookId: string, sectionId?: string, layout: PageLayout = 'default') => {
        const existingPages = get().pages.filter(p => p.notebookId === notebookId && p.sectionId === sectionId);
        const page: Page = {
            id: generateId(),
            notebookId,
            sectionId,
            layout,
            title: '',
            content: '',
            cornellCues: '',
            cornellSummary: '',
            drawings: [],
            attachments: [],
            tags: [],
            isStarred: false,
            icon: layout === 'cornell' ? 'GraduationCap' : 'FileText',
            pageNumber: existingPages.length + 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const pages = [...get().pages, page];
        set({ pages });
        savePages(pages);

        // If section, add page to section
        if (sectionId) {
            const notebooks = get().notebooks.map(n => {
                if (n.id === notebookId) {
                    return {
                        ...n,
                        sections: n.sections.map(s =>
                            s.id === sectionId ? { ...s, pageIds: [...s.pageIds, page.id] } : s
                        )
                    };
                }
                return n;
            });
            set({ notebooks });
            saveNotebooks(notebooks);
        } else {
            const notebooks = get().notebooks.map(n => {
                if (n.id === notebookId) {
                    return { ...n, rootOrder: [...(n.rootOrder || []), page.id] };
                }
                return n;
            });
            set({ notebooks });
            saveNotebooks(notebooks);
        }

        return page;
    },
    updatePage: (id: string, updates: Partial<Page>) => {
        const pages = get().pages.map(p =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
        );
        set({ pages });
        const updatedPage = pages.find(p => p.id === id);
        if (updatedPage) savePage(updatedPage);
    },

    reorderPages: (notebookId: string, orderedPageIds: string[]) => {
        const allPages = get().pages;
        const otherPages = allPages.filter(p => p.notebookId !== notebookId);
        const notebookPagesMap = new Map(allPages.filter(p => p.notebookId === notebookId).map(p => [p.id, p]));

        const sectionCounters: { [key: string]: number } = {};
        let unsectionedCounter = 1;

        const reorderedNotebookPages = orderedPageIds
            .map((id) => {
                const page = notebookPagesMap.get(id);
                if (page) {
                    if (page.sectionId) {
                        sectionCounters[page.sectionId] = (sectionCounters[page.sectionId] || 0) + 1;
                        return { ...page, pageNumber: sectionCounters[page.sectionId] };
                    } else {
                        return { ...page, pageNumber: unsectionedCounter++ };
                    }
                }
                return null;
            })
            .filter((p): p is Page => p !== null);

        const missingPages = allPages.filter(p =>
            p.notebookId === notebookId && !orderedPageIds.includes(p.id)
        );

        const newPages = [...otherPages, ...reorderedNotebookPages, ...missingPages];
        set({ pages: newPages });
        savePages(newPages);
    },

    deletePage: (id: string) => {
        const allPages = get().pages;
        const pageToDelete = allPages.find(p => p.id === id);
        if (!pageToDelete) return;

        const remainingPages = allPages.filter(p => p.id !== id);

        // Renumber only within the same context
        let counter = 1;
        const updatedPages = remainingPages.map(p => {
            if (p.notebookId === pageToDelete.notebookId && p.sectionId === pageToDelete.sectionId) {
                return { ...p, pageNumber: counter++ };
            }
            return p;
        });

        // Update rootOrder
        const notebooks = get().notebooks.map(n => {
            if (n.id === pageToDelete.notebookId) {
                return { ...n, rootOrder: (n.rootOrder || []).filter(id => id !== pageToDelete.id) };
            }
            return n;
        });

        set({ pages: updatedPages, notebooks });
        savePages(updatedPages);
        saveNotebooks(notebooks);
    },
    getNotebookPages: (notebookId: string) => {
        const notebook = get().notebooks.find(n => n.id === notebookId);
        if (!notebook) return [];

        const notebookPages = get().pages.filter(p => p.notebookId === notebookId);

        return notebookPages.sort((a, b) => {
            if (a.sectionId === b.sectionId) {
                return a.pageNumber - b.pageNumber;
            }
            if (!a.sectionId) return 1;
            if (!b.sectionId) return -1;

            const idxA = notebook.sections.findIndex(s => s.id === a.sectionId);
            const idxB = notebook.sections.findIndex(s => s.id === b.sectionId);
            return idxA - idxB;
        });
    },

    // Sections
    createSection: (notebookId: string, title: string, color: string) => {
        const section: Section = {
            id: generateId(),
            title,
            color,
            pageIds: [],
            createdAt: new Date().toISOString(),
        };
        const notebooks = get().notebooks.map(n =>
            n.id === notebookId ? { ...n, sections: [...n.sections, section], rootOrder: [...(n.rootOrder || []), section.id] } : n
        );
        set({ notebooks });
        saveNotebooks(notebooks);
        return section;
    },

    updateSection: (notebookId: string, sectionId: string, title: string) => {
        const notebooks = get().notebooks.map(n => {
            if (n.id === notebookId) {
                return {
                    ...n,
                    sections: n.sections.map(s =>
                        s.id === sectionId ? { ...s, title } : s
                    )
                };
            }
            return n;
        });
        set({ notebooks });
        saveNotebooks(notebooks);
    },

    deleteSection: (notebookId: string, sectionId: string) => {
        // Clean up pages first causing them to fall back to 'unsectioned'
        const pages = get().pages.map(p =>
            p.sectionId === sectionId ? { ...p, sectionId: undefined } : p
        );
        set({ pages });
        savePages(pages);

        const notebooks = get().notebooks.map(n => {
            if (n.id === notebookId) {
                const newSections = n.sections.filter(s => s.id !== sectionId);
                const newRootOrder = (n.rootOrder || []).filter(id => id !== sectionId);
                // Also add released pages to rootOrder if they moved to root? 
                // Actually they just fall back, but let's keep it simple.
                return { ...n, sections: newSections, rootOrder: newRootOrder };
            }
            return n;
        });
        set({ notebooks });
        saveNotebooks(notebooks);
    },

    // Navigation
    currentPageIndex: 0,
    setCurrentPageIndex: (index: number) => set({ currentPageIndex: index }),
    nextPage: () => {
        const { activePageId, pages, activeNotebookId, setActivePage } = get();
        if (!activeNotebookId || !activePageId) return;

        const activePage = pages.find(p => p.id === activePageId);
        if (!activePage) return;

        const contextPages = pages
            .filter(p => p.notebookId === activeNotebookId && p.sectionId === activePage.sectionId)
            .sort((a, b) => a.pageNumber - b.pageNumber);

        const currentIndex = contextPages.findIndex(p => p.id === activePageId);

        if (currentIndex >= 0 && currentIndex < contextPages.length - 1) {
            setActivePage(contextPages[currentIndex + 1].id);
        } else if (contextPages.length > 0) {
            // Loop back to the first page
            setActivePage(contextPages[0].id);
        }
    },
    prevPage: () => {
        const { activePageId, pages, activeNotebookId, setActivePage } = get();
        if (!activeNotebookId || !activePageId) return;

        const activePage = pages.find(p => p.id === activePageId);
        if (!activePage) return;

        const contextPages = pages
            .filter(p => p.notebookId === activeNotebookId && p.sectionId === activePage.sectionId)
            .sort((a, b) => a.pageNumber - b.pageNumber);

        const currentIndex = contextPages.findIndex(p => p.id === activePageId);

        if (currentIndex > 0) {
            setActivePage(contextPages[currentIndex - 1].id);
        } else if (contextPages.length > 0) {
            // Loop forward to the last page
            setActivePage(contextPages[contextPages.length - 1].id);
        }
    },

    // Editor
    editorMode: 'write',
    setEditorMode: (mode: EditorMode) => set({ editorMode: mode }),
    drawingTool: 'pen',
    setDrawingTool: (tool: DrawingTool) => set({ drawingTool: tool }),
    drawingColor: '#000000',
    setDrawingColor: (color: string) => set({ drawingColor: color }),
    penSize: 2,
    setPenSize: (size: number) => set({ penSize: size }),

    // Search
    searchQuery: '',
    setSearchQuery: (query: string) => set({ searchQuery: query }),
    searchResults: [],
    performSearch: (query: string) => {
        if (!query.trim()) {
            set({ searchResults: [] });
            return;
        }
        const { pages, notebooks } = get();
        const lowerQuery = query.toLowerCase();
        const results: SearchResult[] = [];

        if (lowerQuery === '#favoritos') {
            const starredPages = pages.filter(p => p.isStarred);
            for (const page of starredPages) {
                const notebook = notebooks.find(n => n.id === page.notebookId);
                const plainText = stripHtml(page.content);
                results.push({
                    pageId: page.id,
                    notebookId: page.notebookId,
                    notebookTitle: notebook?.title || 'Caderno desconhecido',
                    pageTitle: page.title || `Página ${page.pageNumber}`,
                    snippet: plainText.substring(0, 80) + (plainText.length > 80 ? '...' : ''),
                    pageNumber: page.pageNumber,
                });
            }
        } else if (lowerQuery === '#recentes') {
            // Simulated recents (last 5 created/modified if possible, here we just slice randomly as no timestamp exists yet)
            const recentPages = [...pages].reverse().slice(0, 5);
            for (const page of recentPages) {
                const notebook = notebooks.find(n => n.id === page.notebookId);
                const plainText = stripHtml(page.content);
                results.push({
                    pageId: page.id,
                    notebookId: page.notebookId,
                    notebookTitle: notebook?.title || 'Caderno desconhecido',
                    pageTitle: page.title || `Página ${page.pageNumber}`,
                    snippet: plainText.substring(0, 80) + (plainText.length > 80 ? '...' : ''),
                    pageNumber: page.pageNumber,
                });
            }
        } else {
            for (const page of pages) {
                const plainText = stripHtml(page.content);
                if (plainText.toLowerCase().includes(lowerQuery) || page.title.toLowerCase().includes(lowerQuery)) {
                    const notebook = notebooks.find(n => n.id === page.notebookId);
                    const textIdx = plainText.toLowerCase().indexOf(lowerQuery);
                    const start = Math.max(0, textIdx - 40);
                    const end = Math.min(plainText.length, textIdx + query.length + 40);
                    const snippet = (start > 0 ? '...' : '') + plainText.slice(start, end) + (end < plainText.length ? '...' : '');

                    results.push({
                        pageId: page.id,
                        notebookId: page.notebookId,
                        notebookTitle: notebook?.title || 'Sem título',
                        pageTitle: page.title || `Página ${page.pageNumber}`,
                        snippet,
                        pageNumber: page.pageNumber,
                    });
                }
            }
        }
        set({ searchResults: results, searchQuery: query });
    },

    // Sidebar
    sidebarOpen: true,
    toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),

    // Flashcards
    flashcards: [],
    createFlashcard: (front: string, back: string, pageId: string, notebookId: string) => {
        const card: Flashcard = {
            id: generateId(),
            notebookId,
            pageId,
            front,
            back,
            createdAt: new Date().toISOString(),
            difficulty: 3,
        };
        const flashcards = [...get().flashcards, card];
        set({ flashcards });
        saveFlashcards(flashcards);
    },
    deleteFlashcard: (id: string) => {
        const flashcards = get().flashcards.filter(f => f.id !== id);
        set({ flashcards });
        saveFlashcards(flashcards);
    },

    reorderRootItems: (notebookId: string, itemIds: string[]) => {
        const notebooks = get().notebooks.map(n =>
            n.id === notebookId ? { ...n, rootOrder: itemIds } : n
        );
        set({ notebooks });
        saveNotebooks(notebooks);
    },

    // Todos
    todos: [],
    createTodo: (text: string, pageId?: string, notebookId?: string, dueDate?: string) => {
        const todo: TodoItem = {
            id: generateId(),
            text,
            completed: false,
            pageId,
            notebookId,
            dueDate,
            createdAt: new Date().toISOString(),
        };
        const todos = [...get().todos, todo];
        set({ todos });
        saveTodos(todos);
    },
    toggleTodo: (id: string) => {
        const todos = get().todos.map(t =>
            t.id === id ? { ...t, completed: !t.completed } : t
        );
        set({ todos });
        saveTodos(todos);
    },
    deleteTodo: (id: string) => {
        const todos = get().todos.filter(t => t.id !== id);
        set({ todos });
        saveTodos(todos);
    },

    // Undo/Redo
    undoStack: [],
    redoStack: [],
    pushUndo: (entry: UndoEntry) => {
        const stack = [...get().undoStack, entry].slice(-50); // max 50 entries
        set({ undoStack: stack, redoStack: [] });
    },
    undo: () => {
        const { undoStack, redoStack } = get();
        if (undoStack.length === 0) return undefined;
        const entry = undoStack[undoStack.length - 1];
        set({
            undoStack: undoStack.slice(0, -1),
            redoStack: [...redoStack, entry],
        });
        return entry;
    },
    redo: () => {
        const { redoStack, undoStack } = get();
        if (redoStack.length === 0) return undefined;
        const entry = redoStack[redoStack.length - 1];
        set({
            redoStack: redoStack.slice(0, -1),
            undoStack: [...undoStack, entry],
        });
        return entry;
    },

    // Zoom
    zoom: 1,
    setZoom: (zoom: number) => set({ zoom: Math.max(0.5, Math.min(2, zoom)) }),

    // UI State
    showTutorial: false,
    setShowTutorial: (show: boolean) => {
        set({ showTutorial: show });
        if (!show) saveSetting('tutorialSeen', true);
    },
    showFlashcards: false,
    setShowFlashcards: (show: boolean) => set({ showFlashcards: show }),
    showTodos: false,
    setShowTodos: (show: boolean) => set({ showTodos: show }),
    showPresentation: false,
    setShowPresentation: (show: boolean) => set({ showPresentation: show }),

    // Settings
    showSettings: false,
    setShowSettings: (show: boolean) => set({ showSettings: show }),
    settings: { ...DEFAULT_SETTINGS },
    updateSettings: (updates: Partial<UserSettings>) => {
        const settings = { ...get().settings, ...updates };
        set({ settings });
        saveSetting('userSettings', settings);
    },
}));

// Initialize from IndexedDB
export async function initializeStore() {
    const store = useAppStore.getState();

    try {
        // Load theme
        const savedTheme = await loadSetting('theme');
        if (savedTheme) {
            store.setTheme(savedTheme);
        }

        // Load notebooks
        let notebooks = await loadNotebooks();
        if (notebooks.length === 0) {
            // First time: create defaults
            notebooks = DEFAULT_NOTEBOOKS;
            await saveNotebooks(notebooks);
        }

        // Load pages
        let pages = await loadPages();

        // Load flashcards
        const flashcards = await loadFlashcards();

        // Load todos
        const todos = await loadTodos();

        // Load settings
        const savedSettings = await loadSetting('userSettings');

        // Check tutorial
        const tutorialSeen = await loadSetting('tutorialSeen');

        useAppStore.setState({
            notebooks,
            pages,
            flashcards,
            todos,
            showTutorial: !tutorialSeen,
            activeNotebookId: notebooks.length > 0 ? notebooks[0].id : null,
            settings: savedSettings ? { ...DEFAULT_SETTINGS, ...savedSettings } : { ...DEFAULT_SETTINGS },
        });

        // If active notebook has no pages, create one
        if (notebooks.length > 0) {
            const nbPages = pages.filter(p => p.notebookId === notebooks[0].id);
            if (nbPages.length === 0) {
                store.createPage(notebooks[0].id);
            }
            // Set active page
            const updatedPages = useAppStore.getState().pages;
            const activePages = updatedPages.filter(p => p.notebookId === notebooks[0].id).sort((a, b) => a.pageNumber - b.pageNumber);
            if (activePages.length > 0) {
                useAppStore.setState({ activePageId: activePages[0].id });
            }
        }
    } catch (err) {
        console.error('Failed to initialize from IndexedDB:', err);
        // Fallback: use defaults
        useAppStore.setState({ notebooks: DEFAULT_NOTEBOOKS });
        await saveNotebooks(DEFAULT_NOTEBOOKS);
    }
}
