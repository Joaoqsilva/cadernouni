import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function generateId(): string {
    return crypto.randomUUID ? crypto.randomUUID() :
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
}

export function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export function formatTime(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function debounce<T extends (...args: any[]) => any>(
    fn: T,
    delay: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout>;
    return (...args: Parameters<T>) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delay);
    };
}

export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
}

export function stripHtml(html: string): string {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
}

export const NOTEBOOK_COLORS = [
    { name: 'Azul', value: '#3b82f6', bg: '#dbeafe' },
    { name: 'Vermelho', value: '#ef4444', bg: '#fee2e2' },
    { name: 'Verde', value: '#22c55e', bg: '#dcfce7' },
    { name: 'Roxo', value: '#a855f7', bg: '#f3e8ff' },
    { name: 'Laranja', value: '#f97316', bg: '#ffedd5' },
    { name: 'Rosa', value: '#ec4899', bg: '#fce7f3' },
    { name: 'Teal', value: '#14b8a6', bg: '#ccfbf1' },
    { name: 'Âmbar', value: '#f59e0b', bg: '#fef3c7' },
];

export const TAG_TYPES = [
    { name: 'Exame', value: 'exam', className: 'tag-exam' },
    { name: 'Leitura', value: 'reading', className: 'tag-reading' },
    { name: 'Importante', value: 'important', className: 'tag-important' },
    { name: 'Revisão', value: 'review', className: 'tag-review' },
];

export const DRAWING_COLORS = [
    '#000000', '#333333', '#666666',
    '#dc2626', '#ea580c', '#d97706',
    '#16a34a', '#0891b2', '#2563eb',
    '#7c3aed', '#c026d3', '#e11d48',
];

export const PEN_SIZES = [
    { name: 'Fino', value: 2 },
    { name: 'Médio', value: 4 },
    { name: 'Grosso', value: 8 },
    { name: 'Marcador', value: 16 },
];
