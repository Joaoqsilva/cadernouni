export interface Notebook {
    id: string;
    title: string;
    color: string;
    colorBg: string;
    icon?: string;
    isStarred?: boolean;
    tags?: string[];
    sections: Section[];
    rootOrder?: string[]; // IDs of pages or sections at the root level
    createdAt: string;
    updatedAt: string;
}

export interface Section {
    id: string;
    title: string;
    color: string;
    pageIds: string[];
    createdAt: string;
}

export type PageLayout = 'default' | 'cornell' | 'japanese';

export interface Page {
    id: string;
    notebookId: string;
    sectionId?: string;
    title: string;
    content: string; // Tiptap HTML
    drawings: DrawingStroke[];
    attachments: Attachment[];
    tags: string[];
    isStarred: boolean;
    icon?: string;
    pageNumber: number;
    layout?: PageLayout;
    cornellCues?: string;
    cornellSummary?: string;
    createdAt: string;
    updatedAt: string;
}

export interface DrawingStroke {
    id: string;
    points: { x: number; y: number }[];
    color: string;
    width: number;
    tool: 'pen' | 'eraser' | 'highlighter';
}

export interface Attachment {
    id: string;
    type: 'image' | 'pdf' | 'audio';
    name: string;
    data: string; // base64 or blob URL
    createdAt: string;
}

export interface FlashcardCategory {
    name: string;
    notebookId?: string;
}

export interface AudioLibraryItem {
    id: string;
    name: string;
    data: string; // Base64
    createdAt: string;
    notebookId?: string;
}

export interface Flashcard {
    id: string;
    notebookId: string;
    pageId: string;
    title?: string;
    front: string;
    back: string;
    wrongOptions?: string[];
    category?: string;
    frontImage?: string; // Base64 or URL
    backImage?: string; // Base64 or URL
    frontAudio?: string; // Base64 or URL
    backAudio?: string; // Base64 or URL
    frontAudios?: string[]; // Array of Base64 or URLs
    backAudios?: string[]; // Array of Base64 or URLs
    tags?: string[];
    createdAt: string;
    lastReviewed?: string;
    nextReview?: string;
    difficulty: number; // 1-5
    interval: number; // days until next review
    easeFactor: number; // SM-2 ease factor
    reviewCount: number;
    streak: number; // consecutive correct answers
    errorHistory?: string[]; // ISO dates of errors for difficulty tracking
    level?: number; // Custom level number
    phase?: number; // Custom phase within a level
}

export interface TodoItem {
    id: string;
    text: string;
    description?: string;
    completed: boolean;
    pageId?: string;
    notebookId?: string;
    dueDate?: string;
    createdAt: string;
}

export interface SearchResult {
    pageId: string;
    notebookId: string;
    notebookTitle: string;
    pageTitle: string;
    snippet: string;
    pageNumber: number;
}

export interface UndoEntry {
    content: string;
    drawings: DrawingStroke[];
    timestamp: number;
}

export type ThemeMode = 'light' | 'dark' | 'midnight' | 'dracula' | 'nord' | 'sepia' | 'snow' | 'pearl' | 'oled' | 'obsidian' | 'silver' | 'graphite';
export type DrawingTool = 'pen' | 'eraser' | 'highlighter' | 'select' | 'shapes' | 'text';
export type EditorMode = 'write' | 'draw';

export type EditorFont = 'caveat' | 'inter' | 'merriweather' | 'jetbrains' | 'lora' | 'roboto-mono' | 'source-serif';
export type AccentColor = 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'cyan' | 'red' | 'yellow';
export type PageStyle = 'lined' | 'grid' | 'blank' | 'dotted';

export interface UserSettings {
    editorFont: EditorFont;
    editorFontSize: number; // 14-24
    accentColor: AccentColor;
    pageStyle: PageStyle;
    showLineNumbers: boolean;
    spellCheck: boolean;
    autoSave: boolean;
    sidebarWidth: number;
    lineSpacing: number; // 28-40
    reducedMotion: boolean;
    darkPaper: boolean;
    gridSnap?: boolean;
    flashcardLayout: 'list' | 'grid' | 'path';
    lastNotebookId?: string;
    lastPageId?: string | null;
    showFlashcards?: boolean;
    flashcardsVolume?: number;
    disableFlashcardsCeleb?: boolean;
    autoPlayFrontAudio?: boolean;
    autoPlayBackAudio?: boolean;
    pageViewMode?: 'single' | 'dual';
    devMode?: boolean;
    fluidUI?: boolean;
}

export interface AppState {
    // Theme
    theme: ThemeMode;
    setTheme: (theme: ThemeMode) => void;
    toggleTheme: () => void;

    // Notebooks
    notebooks: Notebook[];
    activeNotebookId: string | null;
    setActiveNotebook: (id: string) => void;
    createNotebook: (title: string, color: string, colorBg: string) => Notebook;
    updateNotebook: (id: string, updates: Partial<Notebook>) => void;
    deleteNotebook: (id: string) => void;

    // Pages
    pages: Page[];
    activePageId: string | null;
    setActivePage: (id: string) => void;
    createPage: (notebookId: string, sectionId?: string, layout?: PageLayout) => Page;
    updatePage: (id: string, updates: Partial<Page>) => void;
    reorderPages: (notebookId: string, pageIds: string[]) => void;
    deletePage: (id: string) => void;
    getNotebookPages: (notebookId: string) => Page[];
    reorderRootItems: (notebookId: string, itemIds: string[]) => void;

    // Sections
    createSection: (notebookId: string, title: string, color: string) => Section;
    updateSection: (notebookId: string, sectionId: string, title: string) => void;
    deleteSection: (notebookId: string, sectionId: string) => void;

    // Navigation
    currentPageIndex: number;
    setCurrentPageIndex: (index: number) => void;
    nextPage: () => void;
    prevPage: () => void;

    // Editor
    editorMode: EditorMode;
    setEditorMode: (mode: EditorMode) => void;
    drawingTool: DrawingTool;
    setDrawingTool: (tool: DrawingTool) => void;
    drawingColor: string;
    setDrawingColor: (color: string) => void;
    penSize: number;
    setPenSize: (size: number) => void;

    // Search
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    searchResults: SearchResult[];
    performSearch: (query: string) => void;

    // Sidebar
    sidebarOpen: boolean;
    toggleSidebar: () => void;

    // Flashcards
    flashcards: Flashcard[];
    createFlashcard: (front: string, back: string, pageId: string, notebookId: string, tags?: string[], wrongOptions?: string[], category?: string, media?: { frontImage?: string, backImage?: string, frontAudio?: string, backAudio?: string, frontAudios?: string[], backAudios?: string[] }, level?: number, title?: string) => void;
    duplicateFlashcard: (id: string, overrides?: Partial<Flashcard>) => void;
    updateFlashcard: (id: string, updates: Partial<Flashcard>) => void;
    bulkUpdateFlashcards: (ids: string[], updates: Partial<Flashcard>) => void;
    deleteFlashcard: (id: string) => void;
    bulkDeleteFlashcards: (ids: string[]) => void;
    createMultipleFlashcards: (cards: { title?: string, front: string, back: string, pageId: string, notebookId: string, tags?: string[], wrongOptions?: string[], category?: string, frontImage?: string, backImage?: string, frontAudio?: string, backAudio?: string, frontAudios?: string[], backAudios?: string[] }[]) => void;
    reviewFlashcard: (id: string, quality: number) => void;
    getNextIntervals: (card: Flashcard) => { again: string, hard: string, good: string, easy: string };
    flashcardCategories: FlashcardCategory[];
    addFlashcardCategory: (name: string, notebookId?: string) => void;
    deleteFlashcardCategory: (name: string, notebookId?: string) => void;
    updateFlashcardCategory: (oldCat: FlashcardCategory, newName: string, newNotebookId?: string) => void;
    resetFlashcardsProgress: (ids: string[]) => void;
    checkFlashcardExpirations: () => void;
    moveFlashcardsToEnd: (ids: string[]) => void;
    audioLibrary: AudioLibraryItem[];
    addToAudioLibrary: (name: string, data: string, notebookId?: string) => AudioLibraryItem;
    removeFromAudioLibrary: (id: string) => void;
    bulkRemoveFromAudioLibrary: (ids: string[]) => void;
    updateAudioLibraryItem: (id: string, updates: Partial<AudioLibraryItem>) => void;
    syncAudiosToLibrary: () => void;

    // Todos
    todos: TodoItem[];
    createTodo: (text: string, pageId?: string, notebookId?: string, dueDate?: string, description?: string) => void;
    updateTodo: (id: string, updates: Partial<TodoItem>) => void;
    toggleTodo: (id: string) => void;
    deleteTodo: (id: string) => void;

    // Undo/Redo
    undoStack: UndoEntry[];
    redoStack: UndoEntry[];
    pushUndo: (entry: UndoEntry) => void;
    undo: () => UndoEntry | undefined;
    redo: () => UndoEntry | undefined;

    // Zoom
    zoom: number;
    setZoom: (zoom: number) => void;

    // UI State
    showTutorial: boolean;
    setShowTutorial: (show: boolean) => void;
    showFlashcards: boolean;
    setShowFlashcards: (show: boolean) => void;
    showStudyGame: boolean;
    setShowStudyGame: (show: boolean) => void;
    showTodos: boolean;
    setShowTodos: (show: boolean) => void;
    showPresentation: boolean;
    setShowPresentation: (show: boolean) => void;

    // Settings
    showSettings: boolean;
    setShowSettings: (show: boolean) => void;
    settings: UserSettings;
    updateSettings: (updates: Partial<UserSettings>) => void;
    importData: (data: any) => Promise<void>;
}
