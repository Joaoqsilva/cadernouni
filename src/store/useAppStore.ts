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
    lineSpacing: 28,
    reducedMotion: false,
    darkPaper: false,
    gridSnap: false,
    flashcardLayout: 'list',
    flashcardsVolume: 0.6,
    autoPlayFrontAudio: true,
    autoPlayBackAudio: true,
    pageViewMode: 'single',
    devMode: false,
    fluidUI: false,
};
import { generateId, stripHtml } from '@/lib/utils';
import { saveNotebooks, savePages, savePage, saveFlashcards, saveFlashcard, deleteFlashcardFromDB, bulkDeleteFlashcardsFromDB, bulkSaveFlashcards, saveTodos, saveTodo, saveSetting, loadNotebooks, loadPages, loadFlashcards, loadTodos, loadSetting, saveAudioLibrary, loadAudioLibrary } from '@/lib/db';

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
        get().updateSettings({ lastNotebookId: id });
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
    setActivePage: (id: string | null) => {
        set({ activePageId: id });
        get().updateSettings({ lastPageId: id });
        if (!id) return;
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
            icon: layout === 'cornell' ? 'GraduationCap' : layout === 'japanese' ? 'Languages' : 'FileText',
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
    setCurrentPageIndex: (index: number) => {
        const { activeNotebookId, getNotebookPages } = get();
        const notebookPages = activeNotebookId ? getNotebookPages(activeNotebookId) : [];
        if (index >= 0 && index < notebookPages.length) {
            set({ currentPageIndex: index, activePageId: notebookPages[index].id });
        } else {
            set({ currentPageIndex: index });
        }
    },
    nextPage: () => {
        const { activePageId, pages, activeNotebookId, setActivePage } = get();
        if (!activeNotebookId || !activePageId) return;

        const activePage = pages.find(p => p.id === activePageId);
        if (!activePage) return;

        const contextPages = pages
            .filter(p => p.notebookId === activeNotebookId && p.sectionId === activePage.sectionId)
            .sort((a, b) => a.pageNumber - b.pageNumber);

        const currentIndex = contextPages.findIndex(p => p.id === activePageId);

        const isDual = get().settings.pageViewMode === 'dual';
        const step = isDual ? 2 : 1;

        if (currentIndex >= 0 && currentIndex < contextPages.length - step) {
            setActivePage(contextPages[currentIndex + step].id);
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

        const isDual = get().settings.pageViewMode === 'dual';
        const step = isDual ? 2 : 1;

        if (currentIndex >= step) {
            setActivePage(contextPages[currentIndex - step].id);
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
                    pageTitle: page.title || `Página ${page.pageNumber} `,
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
                    pageTitle: page.title || `Página ${page.pageNumber} `,
                    snippet: plainText.substring(0, 80) + (plainText.length > 80 ? '...' : ''),
                    pageNumber: page.pageNumber,
                });
            }
        } else {
            for (const page of pages) {
                const titleLower = page.title.toLowerCase();
                const contentLower = page.content.toLowerCase();

                // Pré-filtro ultra-rápido sem converter HTML
                if (contentLower.includes(lowerQuery) || titleLower.includes(lowerQuery)) {
                    const plainText = stripHtml(page.content);
                    const plainLower = plainText.toLowerCase();

                    // Verifica se de fato a versão SEM HTML contem o termo buscado.
                    if (plainLower.includes(lowerQuery) || titleLower.includes(lowerQuery)) {
                        const notebook = notebooks.find(n => n.id === page.notebookId);
                        const textIdx = plainLower.indexOf(lowerQuery);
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
        }
        set({ searchResults: results, searchQuery: query });
    },

    // Sidebar
    sidebarOpen: true,
    toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),

    // Flashcards
    flashcards: [],
    flashcardCategories: [],
    addFlashcardCategory: (name: string, notebookId?: string) => {
        const current = get().flashcardCategories;
        if (current.find(c => c.name === name && c.notebookId === notebookId)) return;

        const categories = [...current, { name, notebookId }].sort((a, b) => a.name.localeCompare(b.name));
        set({ flashcardCategories: categories });
        saveSetting('flashcardCategories', categories);
    },
    deleteFlashcardCategory: (name: string, notebookId?: string) => {
        const categories = get().flashcardCategories.filter(c => c.name !== name || c.notebookId !== notebookId);
        set({ flashcardCategories: categories });
        saveSetting('flashcardCategories', categories);
    },
    updateFlashcardCategory: (oldCat: { name: string, notebookId?: string }, newName: string, newNotebookId?: string) => {
        const { flashcardCategories, flashcards } = get();

        const updatedCategories = flashcardCategories.map(c =>
            (c.name === oldCat.name && c.notebookId === oldCat.notebookId)
                ? { name: newName, notebookId: newNotebookId } : c
        );

        const updatedFlashcards = flashcards.map(f => {
            if (f.category === oldCat.name && (!oldCat.notebookId || f.notebookId === oldCat.notebookId)) {
                return { ...f, category: newName };
            }
            return f;
        });

        set({ flashcardCategories: updatedCategories, flashcards: updatedFlashcards });
        saveSetting('flashcardCategories', updatedCategories);
        saveFlashcards(updatedFlashcards);
    },
    createFlashcard: (front: string, back: string, pageId: string, notebookId: string, tags?: string[], wrongOptions?: string[], category?: string, media?: { frontImage?: string, backImage?: string, frontAudio?: string, backAudio?: string, frontAudios?: string[], backAudios?: string[] }, level?: number, title?: string) => {
        const card: Flashcard = {
            id: generateId(),
            notebookId,
            pageId,
            title,
            front,
            back,
            category,
            tags: tags || [],
            wrongOptions: wrongOptions || [],
            frontImage: media?.frontImage,
            backImage: media?.backImage,
            frontAudio: media?.frontAudio,
            backAudio: media?.backAudio,
            frontAudios: media?.frontAudios || [],
            backAudios: media?.backAudios || [],
            createdAt: new Date().toISOString(),
            difficulty: 3,
            interval: 0,
            easeFactor: 2.5,
            reviewCount: 0,
            streak: 0,
            level: level || 1,
        };
        const flashcards = [...get().flashcards, card];
        set({ flashcards });
        saveFlashcard(card);

        // Auto-register category if it doesn't exist yet
        if (category) {
            const current = get().flashcardCategories;
            if (!current.find(c => c.name === category && c.notebookId === notebookId)) {
                const categories = [...current, { name: category, notebookId }].sort((a, b) => a.name.localeCompare(b.name));
                set({ flashcardCategories: categories });
                saveSetting('flashcardCategories', categories);
            }
        }
    },
    updateFlashcard: (id: string, updates: Partial<Flashcard>) => {
        const flashcards = get().flashcards.map(f =>
            f.id === id ? { ...f, ...updates } : f
        );
        set({ flashcards });
        const updatedCard = flashcards.find(f => f.id === id);
        if (updatedCard) saveFlashcard(updatedCard);
    },
    bulkUpdateFlashcards: (ids: string[], updates: Partial<Flashcard>) => {
        const idSet = new Set(ids);
        const changed: Flashcard[] = [];
        const flashcards = get().flashcards.map(f => {
            if (idSet.has(f.id)) {
                const updated = { ...f, ...updates };
                changed.push(updated);
                return updated;
            }
            return f;
        });
        set({ flashcards });
        if (changed.length > 0) bulkSaveFlashcards(changed);
    },
    deleteFlashcard: (id: string) => {
        const flashcards = get().flashcards.filter(f => f.id !== id);
        set({ flashcards });
        deleteFlashcardFromDB(id);
    },
    createMultipleFlashcards: (cardsData: { title?: string, front: string, back: string, pageId: string, notebookId: string, tags?: string[], wrongOptions?: string[], category?: string, frontImage?: string, backImage?: string, frontAudio?: string, backAudio?: string, frontAudios?: string[], backAudios?: string[], level?: number }[]) => {
        const newCards: Flashcard[] = cardsData.map(d => ({
            id: generateId(),
            notebookId: d.notebookId,
            pageId: d.pageId,
            title: d.title,
            front: d.front,
            back: d.back,
            category: d.category,
            tags: d.tags || [],
            wrongOptions: d.wrongOptions || [],
            frontImage: d.frontImage,
            backImage: d.backImage,
            frontAudio: d.frontAudio,
            backAudio: d.backAudio,
            frontAudios: d.frontAudios || [],
            backAudios: d.backAudios || [],
            createdAt: new Date().toISOString(),
            difficulty: 3,
            interval: 0,
            easeFactor: 2.5,
            reviewCount: 0,
            streak: 0,
            level: d.level || 1,
        }));
        const flashcards = [...get().flashcards, ...newCards];
        set({ flashcards });
        bulkSaveFlashcards(newCards);

        // Auto-register any new categories
        const current = get().flashcardCategories;
        const newCats: { name: string, notebookId?: string }[] = [];
        cardsData.forEach(d => {
            if (d.category && !current.find(c => c.name === d.category && c.notebookId === d.notebookId) && !newCats.find(c => c.name === d.category && c.notebookId === d.notebookId)) {
                newCats.push({ name: d.category, notebookId: d.notebookId });
            }
        });
        if (newCats.length > 0) {
            const categories = [...current, ...newCats].sort((a, b) => a.name.localeCompare(b.name));
            set({ flashcardCategories: categories });
            saveSetting('flashcardCategories', categories);
        }
    },
    duplicateFlashcard: (id: string, overrides?: Partial<Flashcard>) => {
        const cardToClone = get().flashcards.find(f => f.id === id);
        if (!cardToClone) return;
        const newCard: Flashcard = {
            ...cardToClone,
            id: generateId(),
            createdAt: new Date().toISOString(),
            difficulty: 3,
            interval: 0,
            easeFactor: 2.5,
            reviewCount: 0,
            streak: 0,
            errorHistory: [],
            lastReviewed: undefined,
            nextReview: undefined,
            ...overrides
        };
        const flashcards = [...get().flashcards, newCard];
        set({ flashcards });
        saveFlashcard(newCard);
    },
    bulkDeleteFlashcards: (ids: string[]) => {
        const idSet = new Set(ids);
        const flashcards = get().flashcards.filter(f => !idSet.has(f.id));
        set({ flashcards });
        bulkDeleteFlashcardsFromDB(ids);
    },
    resetFlashcardsProgress: (ids: string[]) => {
        const idSet = new Set(ids);
        const changed: Flashcard[] = [];
        const flashcards = get().flashcards.map(f => {
            if (idSet.has(f.id)) {
                const reset = {
                    ...f,
                    interval: 0,
                    easeFactor: 2.5,
                    streak: 0,
                    reviewCount: 0,
                    errorHistory: [],
                    nextReview: undefined,
                    lastReviewed: undefined
                };
                changed.push(reset);
                return reset;
            }
            return f;
        });
        set({ flashcards });
        if (changed.length > 0) bulkSaveFlashcards(changed);
    },
    checkFlashcardExpirations: () => {
        const { flashcards } = get();
        const now = Date.now();
        const EXPIRE_TIME = 48 * 60 * 60 * 1000;

        const changed: Flashcard[] = [];
        const updatedFlashcards = flashcards.map(f => {
            if ((f.level || 1) > 1) {
                const refDate = f.lastReviewed ? new Date(f.lastReviewed).getTime() : new Date(f.createdAt).getTime();
                if (now - refDate > EXPIRE_TIME) {
                    const expired = {
                        ...f,
                        level: 1,
                        phase: 1,
                        interval: 0,
                        streak: 0,
                        nextReview: undefined
                    };
                    changed.push(expired);
                    return expired;
                }
            }
            return f;
        });

        if (changed.length > 0) {
            set({ flashcards: updatedFlashcards });
            bulkSaveFlashcards(changed);
        }
    },
    moveFlashcardsToEnd: (ids: string[]) => {
        if (!ids.length) return;
        const { flashcards } = get();
        const idSet = new Set(ids);
        const toMove = flashcards.filter(f => idSet.has(f.id));
        const others = flashcards.filter(f => !idSet.has(f.id));
        const newList = [...others, ...toMove];
        set({ flashcards: newList });
        saveFlashcards(newList);
    },
    audioLibrary: [],
    addToAudioLibrary: (name: string, data: string, notebookId?: string) => {
        const item = {
            id: generateId(),
            name,
            data,
            createdAt: new Date().toISOString(),
            notebookId
        };
        const items = [...get().audioLibrary, item];
        set({ audioLibrary: items });
        saveAudioLibrary(items);
        return item;
    },
    removeFromAudioLibrary: (id: string) => {
        get().bulkRemoveFromAudioLibrary([id]);
    },
    bulkRemoveFromAudioLibrary: (ids: string[]) => {
        const { audioLibrary, flashcards } = get();
        const itemsToRemove = audioLibrary.filter(i => ids.includes(i.id));
        if (itemsToRemove.length === 0) return;

        const remainingItems = audioLibrary.filter(i => !ids.includes(i.id));
        const remainingDatas = new Set(remainingItems.map(i => i.data));

        const audioDatasToRemoveCompletely = new Set(
            itemsToRemove
                .map(i => i.data)
                .filter(data => !remainingDatas.has(data))
        );

        if (audioDatasToRemoveCompletely.size === 0) {
            // Only duplicates were removed, library content is still there
            set({ audioLibrary: remainingItems });
            saveAudioLibrary(remainingItems);
            return;
        }

        const updatedFlashcards = flashcards.map(f => {
            const hasFront = f.frontAudio && audioDatasToRemoveCompletely.has(f.frontAudio);
            const frontArrayHasAny = (f.frontAudios || []).some(a => audioDatasToRemoveCompletely.has(a));
            const hasBack = f.backAudio && audioDatasToRemoveCompletely.has(f.backAudio);
            const backArrayHasAny = (f.backAudios || []).some(a => audioDatasToRemoveCompletely.has(a));

            if (!hasFront && !frontArrayHasAny && !hasBack && !backArrayHasAny) return f;

            const frontAudios = (f.frontAudios || []).filter(a => !audioDatasToRemoveCompletely.has(a));
            const backAudios = (f.backAudios || []).filter(a => !audioDatasToRemoveCompletely.has(a));

            return {
                ...f,
                frontAudios,
                backAudios,
                frontAudio: (f.frontAudio && audioDatasToRemoveCompletely.has(f.frontAudio)) ? (frontAudios[0] || undefined) : f.frontAudio,
                backAudio: (f.backAudio && audioDatasToRemoveCompletely.has(f.backAudio)) ? (backAudios[0] || undefined) : f.backAudio,
            };
        });

        set({ audioLibrary: remainingItems, flashcards: updatedFlashcards });
        saveAudioLibrary(remainingItems);
        saveFlashcards(updatedFlashcards);
    },
    updateAudioLibraryItem: (id: string, updates: any) => {
        const items = get().audioLibrary.map(i => i.id === id ? { ...i, ...updates } : i);
        set({ audioLibrary: items });
        saveAudioLibrary(items);
    },
    syncAudiosToLibrary: () => {
        const { flashcards, audioLibrary } = get();
        let newItems = [...audioLibrary];
        let changed = false;

        const existingAudioDatas = new Set(newItems.map(item => item.data));

        flashcards.forEach(card => {
            if (card.frontAudio && !existingAudioDatas.has(card.frontAudio)) {
                const item = {
                    id: generateId(),
                    name: `Áudio (Recuperado) - ${stripHtml(card.front).substring(0, 15)}...`,
                    data: card.frontAudio,
                    createdAt: new Date().toISOString(),
                    notebookId: card.notebookId
                };
                newItems.push(item);
                existingAudioDatas.add(card.frontAudio);
                changed = true;
            }
            if (card.backAudio && !existingAudioDatas.has(card.backAudio)) {
                const item = {
                    id: generateId(),
                    name: `Áudio (Recuperado) - ${stripHtml(card.back).substring(0, 15)}...`,
                    data: card.backAudio,
                    createdAt: new Date().toISOString(),
                    notebookId: card.notebookId
                };
                newItems.push(item);
                existingAudioDatas.add(card.backAudio);
                changed = true;
            }
        });

        if (changed) {
            set({ audioLibrary: newItems });
            saveAudioLibrary(newItems);
        }
    },
    reviewFlashcard: (id: string, quality: number) => {
        // Enhanced SM-2 algorithm with 4 grades:
        // 0 = Again (complete fail), 1 = Hard (recalled with difficulty), 
        // 2 = Good (recalled correctly), 3 = Easy (recalled effortlessly)
        const flashcards = get().flashcards.map(f => {
            if (f.id !== id) return f;

            let { easeFactor, interval, streak, reviewCount } = f;
            const ef = easeFactor || 2.5;
            const now = new Date();

            let newEF: number;
            let newInterval: number;
            let newStreak: number;

            if (quality === 0) {
                // AGAIN — complete reset, card goes back to learning
                newEF = Math.max(1.3, ef - 0.2);
                newInterval = 0; // Review again in this session
                newStreak = 0;
            } else if (quality === 1) {
                // HARD — recalled but with difficulty
                // Slight penalty to EF, shorter interval multiplier
                newEF = Math.max(1.3, ef - 0.15);
                newStreak = streak; // Don't reset streak, but don't increase either
                if (interval === 0) {
                    newInterval = 1; // 1 day
                } else if (interval === 1) {
                    newInterval = 2; // 2 days instead of jumping to 6
                } else {
                    newInterval = Math.max(interval + 1, Math.round(interval * 1.2)); // Grow slowly
                }
            } else if (quality === 2) {
                // GOOD — standard correct recall
                newEF = Math.max(1.3, ef + 0.0); // Keep EF stable on Good
                newStreak = streak + 1;
                if (interval === 0) {
                    newInterval = 1; // 1 day
                } else if (interval === 1) {
                    newInterval = 6; // 6 days (standard SM-2)
                } else {
                    newInterval = Math.round(interval * ef);
                }
            } else {
                // EASY — effortless recall, boost interval
                newEF = Math.max(1.3, ef + 0.15); // Reward ease
                newStreak = streak + 1;
                if (interval === 0) {
                    newInterval = 4; // Skip to 4 days
                } else if (interval <= 1) {
                    newInterval = 8; // Skip ahead
                } else {
                    newInterval = Math.round(interval * ef * 1.3); // Extra 30% boost
                }
            }

            // Fuzz factor: add ±5% randomization to prevent review clustering
            if (newInterval > 2) {
                const fuzz = Math.round(newInterval * 0.05);
                newInterval += Math.floor(Math.random() * (fuzz * 2 + 1)) - fuzz;
                newInterval = Math.max(1, newInterval);
            }

            // Cap maximum interval at 365 days
            newInterval = Math.min(newInterval, 365);

            const nextReview = new Date(now.getTime() + newInterval * 24 * 60 * 60 * 1000);

            let newErrorHistory = f.errorHistory || [];
            if (quality === 0) {
                newErrorHistory = [...newErrorHistory, now.toISOString()];
                if (newErrorHistory.length > 50) {
                    newErrorHistory = newErrorHistory.slice(-50);
                }
            }

            return {
                ...f,
                easeFactor: newEF,
                interval: newInterval,
                streak: newStreak,
                reviewCount: (reviewCount || 0) + 1,
                difficulty: quality === 0 ? 5 : quality === 1 ? 4 : quality === 2 ? 3 : 1,
                lastReviewed: now.toISOString(),
                nextReview: nextReview.toISOString(),
                errorHistory: newErrorHistory,
            };
        });
        set({ flashcards });
        const updatedCard = flashcards.find(f => f.id === id);
        if (updatedCard) saveFlashcard(updatedCard);
    },
    // Helper: preview what interval each button would produce for a card
    getNextIntervals: (card: Flashcard): { again: string, hard: string, good: string, easy: string } => {
        const ef = card.easeFactor || 2.5;
        const interval = card.interval || 0;

        const fmt = (days: number): string => {
            if (days === 0) return 'Agora';
            if (days === 1) return '1 dia';
            if (days < 30) return `${days} dias`;
            if (days < 365) return `${Math.round(days / 30)} mês${Math.round(days / 30) > 1 ? 'es' : ''}`;
            return `${(days / 365).toFixed(1)} ano${days >= 730 ? 's' : ''}`;
        };

        // Again
        const againDays = 0;

        // Hard
        let hardDays: number;
        if (interval === 0) hardDays = 1;
        else if (interval === 1) hardDays = 2;
        else hardDays = Math.max(interval + 1, Math.round(interval * 1.2));

        // Good
        let goodDays: number;
        if (interval === 0) goodDays = 1;
        else if (interval === 1) goodDays = 6;
        else goodDays = Math.round(interval * ef);

        // Easy
        let easyDays: number;
        if (interval === 0) easyDays = 4;
        else if (interval <= 1) easyDays = 8;
        else easyDays = Math.round(interval * ef * 1.3);

        return { again: fmt(againDays), hard: fmt(Math.min(hardDays, 365)), good: fmt(Math.min(goodDays, 365)), easy: fmt(Math.min(easyDays, 365)) };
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
    createTodo: (text: string, pageId?: string, notebookId?: string, dueDate?: string, description?: string) => {
        const todo: TodoItem = {
            id: generateId(),
            text,
            description,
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
    updateTodo: (id: string, updates: Partial<TodoItem>) => {
        const todos = get().todos.map(t =>
            t.id === id ? { ...t, ...updates } : t
        );
        set({ todos });
        const updatedTodo = todos.find(t => t.id === id);
        if (updatedTodo) saveTodo(updatedTodo);
    },
    toggleTodo: (id: string) => {
        const todos = get().todos.map(t =>
            t.id === id ? { ...t, completed: !t.completed } : t
        );
        set({ todos });
        const updatedTodo = todos.find(t => t.id === id);
        if (updatedTodo) saveTodo(updatedTodo);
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
    setShowFlashcards: (show: boolean) => {
        set({ showFlashcards: show, ...(show ? { showStudyGame: false } : {}) });
        get().updateSettings({ showFlashcards: show });
    },
    showStudyGame: false,
    setShowStudyGame: (show: boolean) => {
        set({ showStudyGame: show, ...(show ? { showFlashcards: false } : {}) });
    },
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
    importData: async (data: any) => {
        if (!data) return;

        const updates: any = {};
        if (data.notebooks) updates.notebooks = data.notebooks;
        if (data.pages) updates.pages = data.pages;
        if (data.flashcards) updates.flashcards = data.flashcards;
        if (data.todos) updates.todos = data.todos;
        if (data.audioLibrary) updates.audioLibrary = data.audioLibrary;
        if (data.settings) updates.settings = data.settings;
        if (data.theme) updates.theme = data.theme;

        set(updates);

        // Persist all imported data
        if (updates.notebooks) await saveNotebooks(updates.notebooks);
        if (updates.pages) await savePages(updates.pages);
        if (updates.flashcards) await saveFlashcards(updates.flashcards);
        if (updates.todos) await saveTodos(updates.todos);
        if (updates.audioLibrary) await saveAudioLibrary(updates.audioLibrary);
        if (updates.settings) await saveSetting('userSettings', updates.settings);
        if (updates.theme) await saveSetting('theme', updates.theme);

        // Reset active IDs if they don't exist anymore
        const state = get();
        if (state.activeNotebookId && !state.notebooks.some(n => n.id === state.activeNotebookId)) {
            set({ activeNotebookId: state.notebooks[0]?.id || null });
        }
        if (state.activePageId && !state.pages.some(p => p.id === state.activePageId)) {
            const nbPages = state.getNotebookPages(state.activeNotebookId || '');
            set({ activePageId: nbPages[0]?.id || null });
        }
    },
}));

// Initialize from IndexedDB
export async function initializeStore() {
    const store = useAppStore.getState();

    try {
        // Load settings first
        const savedSettings = await loadSetting('userSettings');
        const settings = savedSettings ? { ...DEFAULT_SETTINGS, ...savedSettings } : { ...DEFAULT_SETTINGS };

        // Load theme
        const savedTheme = await loadSetting('theme');
        if (savedTheme) store.setTheme(savedTheme);

        // Load other data
        let notebooks = await loadNotebooks();
        if (notebooks.length === 0) {
            notebooks = DEFAULT_NOTEBOOKS;
            await saveNotebooks(notebooks);
        }

        const pages = await loadPages();
        const flashcards = await loadFlashcards();
        const todos = await loadTodos();
        const audioLibrary = await loadAudioLibrary();
        const tutorialSeen = await loadSetting('tutorialSeen');
        const rawCategories = (await loadSetting('flashcardCategories')) || [];
        const flashcardCategories = rawCategories.map((c: any) => typeof c === 'string' ? { name: c } : c);

        // Determine active notebook
        let activeNotebookId = settings.lastNotebookId;
        if (!activeNotebookId || !notebooks.some(n => n.id === activeNotebookId)) {
            activeNotebookId = notebooks.length > 0 ? notebooks[0].id : null;
        }

        // Determine active page
        let activePageId = null;
        let currentPageIndex = 0;

        if (activeNotebookId) {
            const nbPages = pages.filter(p => p.notebookId === activeNotebookId).sort((a, b) => a.pageNumber - b.pageNumber);

            if (nbPages.length === 0) {
                const newPage = store.createPage(activeNotebookId);
                activePageId = newPage.id;
                currentPageIndex = 0;
            } else {
                activePageId = settings.lastPageId;

                // Se o lastPageId for explicitamente null (Dashboard), ou se a página não existir mais
                if (activePageId === undefined) {
                    // Primeira vez ou sem registro: pega a primeira página
                    activePageId = nbPages[0].id;
                    currentPageIndex = 0;
                } else if (activePageId === null) {
                    // Explicitamente Dashboard/Explorar
                    currentPageIndex = 0;
                } else if (!nbPages.some(p => p.id === activePageId)) {
                    // Página não existe mais: pega a primeira
                    activePageId = nbPages[0].id;
                    currentPageIndex = 0;
                } else {
                    currentPageIndex = nbPages.findIndex(p => p.id === activePageId);
                }
            }
        }

        // Apply state
        useAppStore.setState({
            notebooks,
            pages,
            flashcards,
            todos,
            audioLibrary,
            flashcardCategories,
            showTutorial: !tutorialSeen,
            settings,
            activeNotebookId,
            activePageId,
            showFlashcards: settings.showFlashcards || false,
            currentPageIndex: currentPageIndex >= 0 ? currentPageIndex : 0
        });

        // Check for expired levels (48h rule)
        store.checkFlashcardExpirations();

    } catch (err) {
        console.error('Failed to initialize from IndexedDB:', err);
        useAppStore.setState({ notebooks: DEFAULT_NOTEBOOKS });
        await saveNotebooks(DEFAULT_NOTEBOOKS);
    }
}
