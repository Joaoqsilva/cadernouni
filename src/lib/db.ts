import { openDB, type IDBPDatabase } from 'idb';
import type { Notebook, Page, Flashcard, TodoItem } from '@/types';

const DB_NAME = 'cadernouni-db';
const DB_VERSION = 2;

let dbInstance: IDBPDatabase | null = null;

async function getDB(): Promise<IDBPDatabase> {
    if (dbInstance) return dbInstance;

    dbInstance = await openDB(DB_NAME, DB_VERSION, {
        upgrade(db, oldVersion) {
            // Notebooks store
            if (!db.objectStoreNames.contains('notebooks')) {
                db.createObjectStore('notebooks', { keyPath: 'id' });
            }
            // Pages store
            if (!db.objectStoreNames.contains('pages')) {
                const pageStore = db.createObjectStore('pages', { keyPath: 'id' });
                pageStore.createIndex('notebookId', 'notebookId', { unique: false });
            }
            // Flashcards store
            if (!db.objectStoreNames.contains('flashcards')) {
                const flashStore = db.createObjectStore('flashcards', { keyPath: 'id' });
                flashStore.createIndex('notebookId', 'notebookId', { unique: false });
            }
            // Todos store
            if (!db.objectStoreNames.contains('todos')) {
                db.createObjectStore('todos', { keyPath: 'id' });
            }
            // Settings store
            if (!db.objectStoreNames.contains('settings')) {
                db.createObjectStore('settings', { keyPath: 'key' });
            }
            // Audio Library store
            if (!db.objectStoreNames.contains('audioLibrary')) {
                db.createObjectStore('audioLibrary', { keyPath: 'id' });
            }
        },
    });

    return dbInstance;
}

// ===== NOTEBOOKS =====
export async function saveNotebooks(notebooks: Notebook[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction('notebooks', 'readwrite');
    const store = tx.objectStore('notebooks');

    // Clear and rewrite all
    await store.clear();
    for (const notebook of notebooks) {
        await store.put(notebook);
    }
    await tx.done;
}

export async function loadNotebooks(): Promise<Notebook[]> {
    const db = await getDB();
    return db.getAll('notebooks');
}

// ===== PAGES =====
export async function savePages(pages: Page[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction('pages', 'readwrite');
    const store = tx.objectStore('pages');

    await store.clear();
    for (const page of pages) {
        await store.put(page);
    }
    await tx.done;
}

export async function savePage(page: Page): Promise<void> {
    const db = await getDB();
    await db.put('pages', page);
}

export async function loadPages(): Promise<Page[]> {
    const db = await getDB();
    return db.getAll('pages');
}

export async function loadPagesByNotebook(notebookId: string): Promise<Page[]> {
    const db = await getDB();
    return db.getAllFromIndex('pages', 'notebookId', notebookId);
}

// ===== FLASHCARDS =====
export async function saveFlashcards(flashcards: Flashcard[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction('flashcards', 'readwrite');
    const store = tx.objectStore('flashcards');
    await store.clear();
    // Parallel puts within same transaction for speed
    await Promise.all(flashcards.map(card => store.put(card)));
    await tx.done;
}

export async function saveFlashcard(flashcard: Flashcard): Promise<void> {
    const db = await getDB();
    await db.put('flashcards', flashcard);
}

export async function deleteFlashcardFromDB(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('flashcards', id);
}

export async function bulkDeleteFlashcardsFromDB(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const db = await getDB();
    const tx = db.transaction('flashcards', 'readwrite');
    const store = tx.objectStore('flashcards');
    await Promise.all(ids.map(id => store.delete(id)));
    await tx.done;
}

export async function bulkSaveFlashcards(flashcards: Flashcard[]): Promise<void> {
    if (flashcards.length === 0) return;
    const db = await getDB();
    const tx = db.transaction('flashcards', 'readwrite');
    const store = tx.objectStore('flashcards');
    await Promise.all(flashcards.map(card => store.put(card)));
    await tx.done;
}

export async function loadFlashcards(): Promise<Flashcard[]> {
    const db = await getDB();
    return db.getAll('flashcards');
}

// ===== TODOS =====
export async function saveTodos(todos: TodoItem[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction('todos', 'readwrite');
    const store = tx.objectStore('todos');
    await store.clear();
    for (const todo of todos) {
        await store.put(todo);
    }
    await tx.done;
}

export async function saveTodo(todo: TodoItem): Promise<void> {
    const db = await getDB();
    await db.put('todos', todo);
}

export async function loadTodos(): Promise<TodoItem[]> {
    const db = await getDB();
    return db.getAll('todos');
}

// ===== AUDIO LIBRARY =====
export async function saveAudioLibrary(items: any[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction('audioLibrary', 'readwrite');
    const store = tx.objectStore('audioLibrary');
    await store.clear();
    for (const item of items) {
        await store.put(item);
    }
    await tx.done;
}

export async function loadAudioLibrary(): Promise<any[]> {
    const db = await getDB();
    return db.getAll('audioLibrary');
}

// ===== SETTINGS =====
export async function saveSetting(key: string, value: any): Promise<void> {
    const db = await getDB();
    await db.put('settings', { key, value });
}

export async function loadSetting(key: string): Promise<any> {
    const db = await getDB();
    const result = await db.get('settings', key);
    return result?.value;
}

// ===== EXPORT/IMPORT =====
export async function exportAllData(): Promise<string> {
    const db = await getDB();
    const data = {
        notebooks: await db.getAll('notebooks'),
        pages: await db.getAll('pages'),
        flashcards: await db.getAll('flashcards'),
        todos: await db.getAll('todos'),
        audioLibrary: await db.getAll('audioLibrary'),
        exportedAt: new Date().toISOString(),
        version: DB_VERSION,
    };
    return JSON.stringify(data, null, 2);
}

export async function importData(jsonString: string): Promise<void> {
    const data = JSON.parse(jsonString);
    const db = await getDB();

    if (data.notebooks) {
        const tx = db.transaction('notebooks', 'readwrite');
        await tx.objectStore('notebooks').clear();
        for (const item of data.notebooks) await tx.objectStore('notebooks').put(item);
        await tx.done;
    }

    if (data.pages) {
        const tx = db.transaction('pages', 'readwrite');
        await tx.objectStore('pages').clear();
        for (const item of data.pages) await tx.objectStore('pages').put(item);
        await tx.done;
    }

    if (data.flashcards) {
        const tx = db.transaction('flashcards', 'readwrite');
        await tx.objectStore('flashcards').clear();
        for (const item of data.flashcards) await tx.objectStore('flashcards').put(item);
        await tx.done;
    }

    if (data.todos) {
        const tx = db.transaction('todos', 'readwrite');
        await tx.objectStore('todos').clear();
        for (const item of data.todos) await tx.objectStore('todos').put(item);
        await tx.done;
    }

    if (data.audioLibrary) {
        const tx = db.transaction('audioLibrary', 'readwrite');
        await tx.objectStore('audioLibrary').clear();
        for (const item of data.audioLibrary) await tx.objectStore('audioLibrary').put(item);
        await tx.done;
    }
}
