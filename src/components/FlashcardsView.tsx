import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import {
    X, Plus, Trash2, Shuffle, RotateCcw,
    Edit3, Check, BookOpen, Brain, Zap, Clock, TrendingUp, Flame, Filter,
    ArrowLeft, Sparkles, GraduationCap, Target, Award, Star, Copy, Hash,
    LayoutGrid, List, BarChart2, Files, Volume2, Volume1, Image as ImageIcon, AlertTriangle, Map as MapIcon, Book, Minus, Search, Lock, ChevronRight, Layers, MoreHorizontal, ChevronDown, Headphones, Library
} from 'lucide-react';
import type { Flashcard, FlashcardCategory } from '@/types';
import correctSoundMp3 from '../Sounds/correct_sound_3.mp3';
import wrongSoundMp3 from '../Sounds/wrong_answer_3.mp3';

// ─── Theme tokens ───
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
} as const;

// ─── Shared input style base ───
const INPUT_BASE: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: 12,
    border: `1px solid ${C.border}`, background: C.bg, color: C.text,
    fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s',
};

// ======================== CUSTOM SELECT COMPONENT ========================
function CustomSelect({ value, onChange, options, placeholder, icon, style, label }: {
    value: string | number;
    onChange: (val: any) => void;
    options: { value: string | number; label: string; icon?: React.ReactNode }[];
    placeholder?: string;
    icon?: React.ReactNode;
    style?: React.CSSProperties;
    label?: string;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => opt.value === value);

    return (
        <div ref={containerRef} style={{ position: 'relative', width: '100%', ...style }}>
            {label && (
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 8, color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {label}
                </label>
            )}
            <button
                type="button"
                onClick={(e) => { e.preventDefault(); setIsOpen(!isOpen); }}
                style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: 12,
                    border: `1px solid ${C.border}`,
                    background: C.bg,
                    color: C.text,
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    outline: 'none',
                    textAlign: 'left'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
                    {icon && <span style={{ color: C.faint, flexShrink: 0, display: 'flex' }}>{icon}</span>}
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {selectedOption ? selectedOption.label : (placeholder || 'Selecionar...')}
                    </span>
                </div>
                <ChevronDown size={14} style={{
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    color: C.faint,
                    flexShrink: 0
                }} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        style={{
                            position: 'absolute',
                            top: 'calc(100% + 8px)',
                            left: 0,
                            right: 0,
                            background: C.bg,
                            border: `1px solid ${C.border}`,
                            borderRadius: 12,
                            boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
                            zIndex: 2000,
                            overflow: 'hidden',
                            maxHeight: 250,
                            overflowY: 'auto'
                        }}
                    >
                        {options.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    onChange(opt.value);
                                    setIsOpen(false);
                                }}
                                style={{
                                    width: '100%',
                                    padding: '10px 14px',
                                    border: 'none',
                                    background: opt.value === value ? C.primaryDim : 'transparent',
                                    color: opt.value === value ? C.primary : C.text,
                                    fontSize: '0.82rem',
                                    fontWeight: opt.value === value ? 700 : 500,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    transition: 'all 0.1s ease',
                                }}
                                onMouseEnter={e => {
                                    if (opt.value !== value) e.currentTarget.style.background = C.hover;
                                }}
                                onMouseLeave={e => {
                                    if (opt.value !== value) e.currentTarget.style.background = 'transparent';
                                }}
                            >
                                {opt.icon}
                                <span style={{ flex: 1 }}>{opt.label}</span>
                                {opt.value === value && <Check size={12} />}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─── File upload helper (reused by EditCardForm & CreateCardForm) ───
function triggerFileUpload(
    accept: string,
    onLoad: (base64: string) => void
) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (re) => {
            const result = re.target?.result as string;
            if (result) onLoad(result);
        };
        reader.readAsDataURL(file);
    };
    input.click();
}

function triggerMultipleFileUpload(
    accept: string,
    onLoad: (files: { name: string, base64: string }[]) => void
) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = true;
    input.onchange = async (e) => {
        const files = Array.from((e.target as HTMLInputElement).files || []);
        if (!files.length) return;
        const results = await Promise.all(files.map(file => {
            return new Promise<{ name: string, base64: string }>((resolve) => {
                const reader = new FileReader();
                reader.onload = (re) => resolve({ name: file.name, base64: re.target?.result as string });
                reader.readAsDataURL(file);
            });
        }));
        onLoad(results);
    };
    input.click();
}

// ─── Fisher-Yates shuffle (pure utility, no allocation per render) ───
function shuffleArray<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

type ViewMode = 'notebooks' | 'manage' | 'study' | 'study-errors' | 'create' | 'edit' | 'bulk' | 'bulk-edit' | 'categories' | 'stats' | 'map-editor' | 'audio-library';

// ======================== BULK EDIT ========================
function BulkEditForm({ cards, onClose }: { cards: Flashcard[], onClose: () => void }) {
    const { bulkDeleteFlashcards, createMultipleFlashcards, notebooks, activeNotebookId, activePageId, addFlashcardCategory, flashcards } = useAppStore();
    const [text, setText] = useState('');
    const [separator, setSeparator] = useState(';');
    const [isSaving, setIsSaving] = useState(false);
    const [category, setCategory] = useState('');
    const [isAddingNewCat, setIsAddingNewCat] = useState(false);
    const [newCatName, setNewCatName] = useState('');

    useEffect(() => {
        const initialText = cards.map(c => {
            const parts = [c.front, c.back, ...(c.wrongOptions || [])];
            return parts.join(` ${separator} `);
        }).join('\n');
        setText(initialText);
        // Set initial category if all cards share the same one (safe check for empty cards)
        if (cards.length > 0) {
            const sharedCat = cards.every(c => c.category === cards[0].category) ? cards[0].category : '';
            setCategory(sharedCat || '');
        }
    }, [cards, separator]);

    const notebookCategories = useMemo(() => {
        const nbId = cards.length > 0 ? cards[0].notebookId : activeNotebookId;
        const cats = flashcards.filter(f => f.notebookId === nbId && f.category).map(f => f.category as string);
        return Array.from(new Set(cats)).sort();
    }, [flashcards, cards, activeNotebookId]);

    const parsedCards = useMemo(() => {
        if (!text.trim()) return [];
        let finalCat = category;
        if (isAddingNewCat && newCatName.trim()) finalCat = newCatName.trim();

        return text.split('\n')
            .map(line => line.split(separator))
            .filter(parts => parts.length >= 2 && parts[0].trim() && parts[1].trim())
            .map((parts, i) => {
                const originalCard = cards[i];
                return {
                    front: parts[0].trim(),
                    back: parts[1].trim(),
                    wrongOptions: parts.slice(2).map(p => p.trim()).filter(p => p !== ''),
                    notebookId: originalCard?.notebookId || activeNotebookId || '',
                    category: finalCat || undefined,
                    pageId: originalCard?.pageId || activePageId || ''
                };
            });
    }, [text, separator, cards, activeNotebookId, activePageId, category, isAddingNewCat, newCatName]);

    const handleSave = () => {
        if (parsedCards.length === 0) return;
        if (!confirm(`Isso irá substituir os ${cards.length} cards atuais por ${parsedCards.length} novos cards. O progresso de estudo será resetado para estes cards. Deseja continuar?`)) return;

        setIsSaving(true);
        if (isAddingNewCat && newCatName.trim()) {
            addFlashcardCategory(newCatName.trim());
        }

        // 1. Delete old cards
        bulkDeleteFlashcards(cards.map(c => c.id));

        // 2. Create new cards
        setTimeout(() => {
            createMultipleFlashcards(parsedCards);
            onClose();
        }, 800);
    };

    const inputStyle = INPUT_BASE;

    return (
        <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.3s ease', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 24 }}>
                <button onClick={onClose} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={20} />
                </button>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: C.text }}>Editor de Lista (Lote)</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, maxWidth: 1000, margin: '0 auto', width: '100%', flex: 1, overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, overflow: 'hidden' }}>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase' }}>Categoria do Lote</label>
                        {!isAddingNewCat ? (
                            <div style={{ display: 'flex', gap: 10, flex: 1 }}>
                                <CustomSelect
                                    value={category}
                                    onChange={setCategory}
                                    options={[
                                        { value: '', label: 'Sem categoria' },
                                        ...notebookCategories.map(cat => ({ value: cat, label: cat }))
                                    ]}
                                    style={{ flex: 1 }}
                                    icon={<Hash size={16} />}
                                />
                                <button onClick={() => setIsAddingNewCat(true)} style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, border: `1px dashed ${C.border}`, background: 'transparent', color: C.primary, cursor: 'pointer' }}><Plus size={20} /></button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: 10 }}>
                                <input autoFocus value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="Nova categoria..." style={{ ...inputStyle, flex: 1 }} />
                                <button onClick={() => setIsAddingNewCat(false)} style={{ width: 44, height: 44, borderRadius: 12, border: `1px solid ${C.border}`, color: C.muted, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={18} /></button>
                            </div>
                        )}
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase' }}>Conteúdo dos Cards Selecionados</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ fontSize: '0.7rem', color: C.faint }}>Separador:</span>
                                <input value={separator} onChange={e => setSeparator(e.target.value)} style={{ width: 30, textAlign: 'center', background: C.surface, border: `1px solid ${C.border}`, color: C.text, borderRadius: 4, height: 24 }} maxLength={1} />
                            </div>
                        </div>
                        <textarea
                            value={text}
                            onChange={e => setText(e.target.value)}
                            style={{ ...inputStyle, flex: 1, resize: 'none', fontFamily: 'monospace', lineHeight: 1.6, overflowY: 'auto' }}
                            placeholder={`Pergunta ${separator} Resposta...`}
                        />
                    </div>

                    <div style={{ padding: '0 0 10px 0' }}>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            style={{
                                width: '100%', padding: '18px', borderRadius: 16, background: C.primary, color: 'white', border: 'none',
                                fontSize: '1rem', fontWeight: 800, cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                boxShadow: '0 10px 30px rgba(76, 141, 255, 0.3)'
                            }}
                        >
                            {isSaving ? <Sparkles className="animate-spin" /> : <Check size={20} />}
                            {isSaving ? 'Salvando Alterações...' : `Salvar ${parsedCards.length} Cards`}
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto', paddingRight: 4 }}>
                    <div style={{ padding: '16px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 16, border: '1px solid rgba(245, 158, 11, 0.2)', marginBottom: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#D97706', marginBottom: 6 }}>
                            <Zap size={16} /> <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>Atenção</span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#B45309', lineHeight: 1.4 }}>
                            Ao salvar, os cards originais filtrados serão substituídos. O progresso de repetição (streak) será reiniciado para estes cards.
                        </p>
                    </div>

                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase' }}>Vista Prévia do Resultado ({parsedCards.length})</label>
                    {parsedCards.map((c, i) => (
                        <div key={i} style={{ padding: '12px 16px', background: C.surface, borderRadius: 12, border: `1px solid ${C.border}`, fontSize: '0.85rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ fontWeight: 700, color: C.text }}>{c.front}</div>
                                {c.category && <span style={{ fontSize: '0.65rem', color: C.primary, background: C.primaryDim, padding: '2px 6px', borderRadius: 6, fontWeight: 800 }}>{c.category}</span>}
                            </div>
                            <div style={{ color: C.primary, marginTop: 2 }}>{c.back}</div>
                            {c.wrongOptions.length > 0 && (
                                <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                                    {c.wrongOptions.map((o, j) => <span key={j} style={{ fontSize: '0.7rem', color: C.danger, background: 'rgba(239,68,68,0.05)', padding: '2px 6px', borderRadius: 4 }}>{o}</span>)}
                                </div>
                            )}
                        </div>
                    ))}
                    {parsedCards.length === 0 && (
                        <div style={{ padding: '40px', textAlign: 'center', color: C.faint, border: `2px dashed ${C.border}`, borderRadius: 16 }}>
                            Nenhum card válido detectado
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ======================== EDIT FORM ========================
function EditCardForm({ card, onClose }: { card: Flashcard, onClose: () => void }) {
    const { updateFlashcard, notebooks, addFlashcardCategory, flashcards, flashcardCategories } = useAppStore();
    const [front, setFront] = useState(card.front);
    const [back, setBack] = useState(card.back);
    const selectedNotebook = card.notebookId;
    const [category, setCategory] = useState(card.category || '');
    const [isAddingNewCat, setIsAddingNewCat] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [wrong1, setWrong1] = useState(card.wrongOptions?.[0] || '');
    const [wrong2, setWrong2] = useState(card.wrongOptions?.[1] || '');
    const [wrong3, setWrong3] = useState(card.wrongOptions?.[2] || '');
    const [frontImage, setFrontImage] = useState<string | undefined>(card.frontImage);
    const [backImage, setBackImage] = useState<string | undefined>(card.backImage);
    const [frontAudios, setFrontAudios] = useState<string[]>(card.frontAudios || (card.frontAudio ? [card.frontAudio] : []));
    const [backAudios, setBackAudios] = useState<string[]>(card.backAudios || (card.backAudio ? [card.backAudio] : []));
    const [level, setLevel] = useState<number>(card.level || 1);
    const [audioTarget, setAudioTarget] = useState<'front' | 'back' | null>(null);

    const [isPreviewFlipped, setIsPreviewFlipped] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const notebookCategories = useMemo(() => {
        const cats = flashcards.filter(f => f.notebookId === selectedNotebook && f.category).map(f => f.category as string);
        const predefined = flashcardCategories.filter(c => !c.notebookId || c.notebookId === selectedNotebook).map(c => c.name);
        return Array.from(new Set([...cats, ...predefined])).sort();
    }, [flashcards, selectedNotebook, flashcardCategories]);

    const inputStyle: React.CSSProperties = { ...INPUT_BASE, padding: '14px 16px', fontSize: '1rem' };

    const handleImageUpload = (side: 'front' | 'back') =>
        triggerFileUpload('image/*', (b64) => side === 'front' ? setFrontImage(b64) : setBackImage(b64));

    const handleAudioUpload = (side: 'front' | 'back') =>
        triggerMultipleFileUpload('audio/*', (files) => {
            const addedAudios = files.map(f => {
                const added = useAppStore.getState().addToAudioLibrary(`Áudio ${side === 'front' ? 'Frente' : 'Verso'} - ${card.front.substring(0, 10) || 'Novo'}...`, f.base64, selectedNotebook);
                return added.data;
            });
            side === 'front' ? setFrontAudios(prev => [...prev, ...addedAudios]) : setBackAudios(prev => [...prev, ...addedAudios]);
        });

    const handleSave = () => {
        if (!front.trim() || !back.trim()) return;

        setIsSaving(true);
        const wrongs = [wrong1.trim(), wrong2.trim(), wrong3.trim()].filter(w => w !== '');
        let finalCat = category;
        if (isAddingNewCat && newCatName.trim()) {
            addFlashcardCategory(newCatName.trim(), selectedNotebook);
            finalCat = newCatName.trim();
        }

        setTimeout(() => {
            updateFlashcard(card.id, {
                front: front.trim(),
                back: back.trim(),
                notebookId: selectedNotebook,
                wrongOptions: wrongs.length > 0 ? wrongs : [],
                category: finalCat || undefined,
                frontImage,
                backImage,
                frontAudio: frontAudios.length > 0 ? frontAudios[0] : undefined,
                backAudio: backAudios.length > 0 ? backAudios[0] : undefined,
                frontAudios,
                backAudios,
                level
            });
            onClose();
        }, 400);
    };

    return (
        <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 24 }}>
                <button onClick={onClose} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={20} />
                </button>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: C.text }}>Editar Flashcard</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 40, maxWidth: 1000, width: '100%', margin: '0 auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        {/* Notebook is fixed based on current context */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 8, color: C.faint, textTransform: 'uppercase' }}>Categoria</label>
                            {!isAddingNewCat ? (
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <CustomSelect
                                        value={category}
                                        onChange={setCategory}
                                        options={[
                                            { value: '', label: 'Sem categoria' },
                                            ...notebookCategories.map(cat => ({ value: cat, label: cat }))
                                        ]}
                                        style={{ flex: 1 }}
                                        icon={<Hash size={16} />}
                                    />
                                    <button onClick={() => setIsAddingNewCat(true)} style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, border: `1px dashed ${C.border}`, background: 'transparent', color: C.primary, cursor: 'pointer' }}><Plus size={20} /></button>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <input autoFocus value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="Nova..." style={{ ...inputStyle, flex: 1 }} />
                                    <button onClick={() => setIsAddingNewCat(false)} style={{ width: 48, borderRadius: 12, border: `1px solid ${C.border}`, color: C.muted, background: 'transparent', cursor: 'pointer' }}><X size={18} /></button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Level managed via map */}

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>Pergunta (Frente)</label>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <button onClick={() => setAudioTarget('front')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${frontAudios.length ? C.primary : C.border}`, background: frontAudios.length ? C.primaryDim : 'transparent', color: frontAudios.length ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }} title="Selecionar da Biblioteca">
                                        <Library size={14} /> Bibl.
                                    </button>
                                    <button onClick={() => handleAudioUpload('front')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${frontAudios.length ? C.primary : C.border}`, background: frontAudios.length ? C.primaryDim : 'transparent', color: frontAudios.length ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }} title="Upload do Dispositivo">
                                        <Volume2 size={14} /> {frontAudios.length ? `Adicionar+ (${frontAudios.length})` : 'Upload'}
                                    </button>
                                </div>
                                <button onClick={() => handleImageUpload('front')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${frontImage ? C.primary : C.border}`, background: frontImage ? C.primaryDim : 'transparent', color: frontImage ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }}>
                                    <ImageIcon size={14} /> {frontImage ? 'Trocar Imagem' : 'Adicionar Imagem'}
                                </button>
                            </div>
                        </div>
                        <textarea value={front} onChange={e => setFront(e.target.value)} onFocus={() => setIsPreviewFlipped(false)} rows={3} style={{ ...inputStyle, resize: 'none', border: !isPreviewFlipped ? `1px solid ${C.primary}` : `1px solid ${C.border}` }} />
                        {frontAudios.length > 0 && (
                            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {frontAudios.map((a, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, background: C.primaryDim, color: C.primary, padding: '4px 8px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 700 }}>
                                        <Volume2 size={12} /> Áudio {i + 1}
                                        <button onClick={() => setFrontAudios(prev => prev.filter((_, idx) => idx !== i))} style={{ background: 'transparent', border: 'none', color: C.danger, cursor: 'pointer', padding: 0 }}><X size={12} /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {frontImage && (
                            <div style={{ marginTop: 8, position: 'relative', width: 'fit-content' }}>
                                <img src={frontImage} style={{ maxWidth: 100, maxHeight: 100, borderRadius: 8, border: `1px solid ${C.border}` }} />
                                <button onClick={() => setFrontImage(undefined)} style={{ position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderRadius: '50%', background: C.danger, color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={12} /></button>
                            </div>
                        )}
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>Resposta (Verso)</label>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <button onClick={() => setAudioTarget('back')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${backAudios.length ? C.primary : C.border}`, background: backAudios.length ? C.primaryDim : 'transparent', color: backAudios.length ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }} title="Selecionar da Biblioteca">
                                        <Library size={14} /> Bibl.
                                    </button>
                                    <button onClick={() => handleAudioUpload('back')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${backAudios.length ? C.primary : C.border}`, background: backAudios.length ? C.primaryDim : 'transparent', color: backAudios.length ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }} title="Upload do Dispositivo">
                                        <Volume2 size={14} /> {backAudios.length ? `Adicionar+ (${backAudios.length})` : 'Upload'}
                                    </button>
                                </div>
                                <button onClick={() => handleImageUpload('back')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${backImage ? C.primary : C.border}`, background: backImage ? C.primaryDim : 'transparent', color: backImage ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }}>
                                    <ImageIcon size={14} /> {backImage ? 'Trocar Imagem' : 'Adicionar Imagem'}
                                </button>
                            </div>
                        </div>
                        <textarea value={back} onChange={e => setBack(e.target.value)} onFocus={() => setIsPreviewFlipped(true)} rows={3} style={{ ...inputStyle, resize: 'none', border: isPreviewFlipped ? `1px solid ${C.primary}` : `1px solid ${C.border}` }} />
                        {backAudios.length > 0 && (
                            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {backAudios.map((a, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, background: C.primaryDim, color: C.primary, padding: '4px 8px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 700 }}>
                                        <Volume2 size={12} /> Áudio {i + 1}
                                        <button onClick={() => setBackAudios(prev => prev.filter((_, idx) => idx !== i))} style={{ background: 'transparent', border: 'none', color: C.danger, cursor: 'pointer', padding: 0 }}><X size={12} /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {backImage && (
                            <div style={{ marginTop: 8, position: 'relative', width: 'fit-content' }}>
                                <img src={backImage} style={{ maxWidth: 100, maxHeight: 100, borderRadius: 8, border: `1px solid ${C.border}` }} />
                                <button onClick={() => setBackImage(undefined)} style={{ position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderRadius: '50%', background: C.danger, color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={12} /></button>
                            </div>
                        )}
                    </div>

                    <div style={{ background: C.surface, padding: 20, borderRadius: 20, border: `1px solid ${C.border}` }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: C.primary, textTransform: 'uppercase', marginBottom: 16 }}>Opções de Escolha</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <input value={wrong1} onChange={e => setWrong1(e.target.value)} onFocus={() => setIsPreviewFlipped(true)} style={{ ...inputStyle, background: C.surface }} placeholder="Incorreta 1" />
                            <input value={wrong2} onChange={e => setWrong2(e.target.value)} onFocus={() => setIsPreviewFlipped(true)} style={{ ...inputStyle, background: C.surface }} placeholder="Incorreta 2" />
                            <input value={wrong3} onChange={e => setWrong3(e.target.value)} onFocus={() => setIsPreviewFlipped(true)} style={{ ...inputStyle, background: C.surface }} placeholder="Incorreta 3" />
                        </div>
                    </div>

                    <button onClick={handleSave} disabled={isSaving || !front.trim() || !back.trim()} style={{ padding: '18px', borderRadius: 16, background: C.primary, color: 'white', border: 'none', fontSize: '1.1rem', fontWeight: 750, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: '0 10px 30px rgba(76, 141, 255, 0.3)' }}>
                        {isSaving ? <Sparkles className="animate-spin" /> : <Edit3 size={20} />}
                        {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                    </button>

                    <AnimatePresence>
                        {audioTarget && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setAudioTarget(null)}>
                                <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} style={{ background: C.bg, borderRadius: 20, width: '100%', maxWidth: 450, boxShadow: '0 20px 40px rgba(0,0,0,0.2)', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                                    <AudioLibrarySelector
                                        onSelect={(data) => {
                                            if (audioTarget === 'front') setFrontAudios(prev => [...prev, data]);
                                            else setBackAudios(prev => [...prev, data]);
                                            setAudioTarget(null);
                                        }}
                                        onCancel={() => setAudioTarget(null)}
                                    />
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 26 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase' }}>Vista Prévia</label>
                        <button onClick={() => setIsPreviewFlipped(!isPreviewFlipped)} style={{ padding: '6px 12px', borderRadius: 8, background: C.surface, border: `1px solid ${C.border}`, fontSize: '0.75rem', color: C.primary, fontWeight: 700, cursor: 'pointer' }}><RotateCcw size={12} /> Girar Preview</button>
                    </div>
                    <div style={{ perspective: '1200px', width: '100%', height: 280 }}>
                        <div style={{ position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: isPreviewFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                            <div style={{ position: 'absolute', inset: 0, borderRadius: 24, padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden', background: C.surface, border: `2px solid ${!isPreviewFlipped ? C.primary : C.border}` }}>
                                {frontImage && <img src={frontImage} style={{ maxWidth: '60%', maxHeight: '40%', borderRadius: 12, marginBottom: 12 }} />}
                                <p style={{ fontSize: '1.25rem', fontWeight: 600, textAlign: 'center' }}>{front || '...'}</p>
                            </div>
                            <div style={{ position: 'absolute', inset: 0, borderRadius: 24, padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: C.primaryDim, border: `2px solid ${isPreviewFlipped ? C.primary : C.border}` }}>
                                {backImage && <img src={backImage} style={{ maxWidth: '60%', maxHeight: '40%', borderRadius: 12, marginBottom: 12 }} />}
                                <p style={{ fontSize: '1.25rem', fontWeight: 600, textAlign: 'center' }}>{back || '...'}</p>
                                {(wrong1 || wrong2 || wrong3) && (
                                    <div style={{ marginTop: 20, width: '100%', display: 'flex', flexDirection: 'column', gap: 6 }}>
                                        {[back, wrong1, wrong2, wrong3].filter(Boolean).map((opt, i) => (
                                            <div key={i} style={{ padding: '6px', background: 'rgba(255,255,255,0.5)', borderRadius: 8, fontSize: '0.8rem', textAlign: 'center' }}>{opt}</div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ======================== BULK CREATE ========================
function BulkCreateForm({ onClose, notebookId }: { onClose: () => void, notebookId: string }) {
    const { createMultipleFlashcards, notebooks, activePageId, addFlashcardCategory, flashcards, flashcardCategories } = useAppStore();
    const [text, setText] = useState('');
    const selectedNotebook = notebookId;
    const [category, setCategory] = useState('');
    const [separator, setSeparator] = useState(';');
    const [isCreating, setIsCreating] = useState(false);
    const [isAddingNewCat, setIsAddingNewCat] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [bulkLevel, setBulkLevel] = useState<number>(1);

    const notebookCategories = useMemo(() => {
        const cats = flashcards.filter(f => f.notebookId === selectedNotebook && f.category).map(f => f.category as string);
        const predefined = flashcardCategories.filter(c => !c.notebookId || c.notebookId === selectedNotebook).map(c => c.name);
        return Array.from(new Set([...cats, ...predefined])).sort();
    }, [flashcards, selectedNotebook, flashcardCategories]);

    const parsedCards = useMemo(() => {
        if (!text.trim()) return [];
        return text.split('\n')
            .map(line => line.split(separator))
            .filter(parts => parts.length >= 2 && parts[0].trim() && parts[1].trim())
            .map(parts => ({
                front: parts[0].trim(),
                back: parts[1].trim(),
                wrongOptions: parts.slice(2).map(p => p.trim()).filter(p => p !== '')
            }));
    }, [text, separator]);

    const handleSubmit = () => {
        if (parsedCards.length === 0) return;
        setIsCreating(true);

        let finalCat = category;
        if (isAddingNewCat && newCatName.trim()) {
            finalCat = newCatName.trim();
            addFlashcardCategory(finalCat, selectedNotebook);
        }

        const cardsData = parsedCards.map(c => ({
            ...c,
            notebookId: selectedNotebook,
            pageId: activePageId || '',
            category: finalCat || undefined,
            level: bulkLevel
        }));

        setTimeout(() => {
            createMultipleFlashcards(cardsData);
            onClose();
        }, 1000);
    };

    const inputStyle = INPUT_BASE;

    return (
        <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.4s ease', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 24 }}>
                <button onClick={onClose} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={20} />
                </button>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: C.text }}>Criação em Lote</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, maxWidth: 1000, margin: '0 auto', width: '100%', flex: 1, overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, overflow: 'hidden' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.8fr', gap: 12 }}>
                        {/* Notebook is fixed */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 6, color: C.faint, textTransform: 'uppercase' }}>Categoria</label>
                            {!isAddingNewCat ? (
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <CustomSelect
                                        value={category}
                                        onChange={setCategory}
                                        options={[
                                            { value: '', label: 'Sem categoria' },
                                            ...notebookCategories.map(cat => ({ value: cat, label: cat }))
                                        ]}
                                        style={{ flex: 1 }}
                                        icon={<Hash size={16} />}
                                    />
                                    <button onClick={() => setIsAddingNewCat(true)} style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10, border: `1px dashed ${C.border}`, background: 'transparent', color: C.primary, cursor: 'pointer' }}><Plus size={18} /></button>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input autoFocus value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="Nova..." style={{ ...inputStyle, flex: 1 }} />
                                    <button onClick={() => setIsAddingNewCat(false)} style={{ width: 44, borderRadius: 10, border: `1px solid ${C.border}`, color: C.muted, background: 'transparent', cursor: 'pointer' }}><X size={16} /></button>
                                </div>
                            )}
                        </div>
                        {/* Level is managed via Map Editor */}
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase' }}>Texto (Frente {separator} Verso)</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ fontSize: '0.7rem', color: C.faint }}>Separador:</span>
                                <input value={separator} onChange={e => setSeparator(e.target.value)} style={{ width: 30, textAlign: 'center', background: C.surface, border: `1px solid ${C.border}`, color: C.text, borderRadius: 4, height: 24, fontSize: '0.8rem' }} maxLength={1} />
                            </div>
                        </div>
                        <textarea
                            value={text}
                            onChange={e => setText(e.target.value)}
                            style={{ ...inputStyle, flex: 1, resize: 'none', fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.6, overflowY: 'auto' }}
                            placeholder={`Pergunta ${separator} Resposta Correta ${separator} Errada 1 ${separator} Errada 2 ${separator} Errada 3\n\nExemplo:\nCapital da França ${separator} Paris ${separator} Londres ${separator} Madri ${separator} Berlim`}
                        />
                    </div>

                    <div style={{ padding: '0 0 10px 0' }}>
                        <button
                            onClick={handleSubmit}
                            disabled={parsedCards.length === 0 || isCreating}
                            style={{
                                width: '100%', padding: '18px', borderRadius: 16, background: C.primary, color: 'white', border: 'none',
                                fontSize: '1rem', fontWeight: 800, cursor: 'pointer', opacity: parsedCards.length === 0 ? 0.5 : 1,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                boxShadow: '0 10px 30px rgba(76, 141, 255, 0.3)'
                            }}
                        >
                            {isCreating ? <Sparkles className="animate-spin" /> : <Copy size={20} />}
                            {isCreating ? 'Importando...' : `Criar ${parsedCards.length} Flashcards`}
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
                    <div style={{ padding: '16px 20px', background: C.surface, borderRadius: 16, border: `1px solid ${C.border}` }}>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: 800, marginBottom: 8, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Sparkles size={16} color={C.primary} /> Múltipla Escolha em Massa
                        </h4>
                        <p style={{ fontSize: '0.8rem', color: C.muted, lineHeight: 1.5 }}>
                            Você pode criar cards simples ou de múltipla escolha. <br /><br />
                            <strong>Formato:</strong> Pergunta {separator} Resposta {separator} Opção Errada 1 {separator} Opção Errada 2...
                        </p>
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', paddingRight: 4 }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>Vista Prévia ({parsedCards.length})</label>
                        {parsedCards.map((c, i) => (
                            <div key={i} style={{ padding: '12px 16px', background: C.surface, borderRadius: 12, border: `1px solid ${C.border}`, fontSize: '0.85rem' }}>
                                <div style={{ fontWeight: 700, color: C.text, marginBottom: 4 }}>{c.front}</div>
                                <div style={{ color: C.primary, fontWeight: 600, fontSize: '0.8rem' }}>✓ {c.back}</div>
                                {c.wrongOptions.length > 0 && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                                        {c.wrongOptions.map((opt, j) => (
                                            <span key={j} style={{ fontSize: '0.7rem', color: C.danger, background: 'rgba(239,68,68,0.1)', padding: '2px 6px', borderRadius: 6, border: '1px solid rgba(239,68,68,0.2)' }}>
                                                ✕ {opt}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {parsedCards.length === 0 && (
                            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px dashed ${C.border}`, borderRadius: 16, opacity: 0.5 }}>
                                <p style={{ fontSize: '0.85rem', color: C.faint }}>Nenhum card válido detectado...</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function playSequentialAudios(audios: string[], volume: number) {
    if (!audios || audios.length === 0) return;
    let current = 0;
    const playNext = () => {
        if (current >= audios.length) return;
        const audio = new Audio(audios[current]);
        audio.volume = volume;
        audio.onended = () => {
            current++;
            playNext();
        };
        audio.play().catch(err => console.error("Error auto-playing sequential audio:", err));
    };
    playNext();
}

// ======================== STUDY SESSION ========================
function StudySession({ cards, onExit }: { cards: Flashcard[]; onExit: () => void }) {
    const { reviewFlashcard, settings, moveFlashcardsToEnd } = useAppStore();
    const [deck, setDeck] = useState<Flashcard[]>([]);
    const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set());
    const [currentIdx, setCurrentIdx] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [answered, setAnswered] = useState(false);
    const [lastAnswer, setLastAnswer] = useState<'correct' | 'wrong' | null>(null);
    const [sessionStats, setSessionStats] = useState({ total: 0, correct: 0, wrong: 0 });
    const [isComplete, setIsComplete] = useState(false);
    const [exitAnim, setExitAnim] = useState(false);
    const [mcOptions, setMcOptions] = useState<string[]>([]);
    const [selectedMc, setSelectedMc] = useState<string | null>(null);
    const [showCeleb, setShowCeleb] = useState(false);
    const [studyMode, setStudyMode] = useState<'normal' | 'reverse'>('normal');

    // Pré-carrega os áudios para evitar lentidão e alocações repetidas em uso intenso (performance/memória)
    const correctAudioObj = useMemo(() => new Audio(correctSoundMp3), []);
    const wrongAudioObj = useMemo(() => new Audio(wrongSoundMp3), []);

    // Pre-compute confetti random values once (avoids recalculating 40× Math.random() every render)
    const confettiPieces = useMemo(() => {
        const COLORS = ['#34D399', '#FBBF24', '#60A5FA', '#F472B6', '#A78BFA', '#fbceb1'];
        return Array.from({ length: 40 }, (_, i) => ({
            xStart: Math.random() * 100,
            xDrift: Math.random() * 10 - 5,
            delay: Math.random() * 0.5,
            duration: 2 + Math.random() * 2,
            w: 10 + Math.random() * 10,
            h: 10 + Math.random() * 10,
            color: COLORS[i % COLORS.length],
            round: i % 2 === 0,
        }));
    }, []);;

    // Initialize deck only once when the session starts
    useEffect(() => {
        setDeck([...cards]);
        setCurrentIdx(0);
        setIsFlipped(false);
        setAnswered(false);
        setLastAnswer(null);
        setIsComplete(false);
        setSessionStats({ total: 0, correct: 0, wrong: 0 });
        setMcOptions([]);
        setSelectedMc(null);
        setShowCeleb(false);
    }, []); // Run only on mount to prevent reset when cards prop updates due to store changes

    const currentCard = deck[currentIdx];

    // useMemo (not useCallback) — derived data, not a function identity
    const cardDisplay = useMemo(() => {
        const empty = { question: '', answer: '', qImage: '', aImage: '', qAudio: undefined as string | undefined, aAudio: undefined as string | undefined, qAudios: [] as string[], aAudios: [] as string[], isCloze: false, clozeQuestion: '' as string | React.ReactNode, clozeAnswer: '' as string | React.ReactNode };
        if (!currentCard) return empty;

        const isReverse = studyMode === 'reverse';
        const rawQ = isReverse ? currentCard.back : currentCard.front;
        const rawA = isReverse ? currentCard.front : currentCard.back;
        const qImg = isReverse ? currentCard.backImage : currentCard.frontImage;
        const aImg = isReverse ? currentCard.frontImage : currentCard.backImage;
        const qAud = isReverse ? currentCard.backAudio : currentCard.frontAudio;
        const aAud = isReverse ? currentCard.frontAudio : currentCard.backAudio;

        const qAuds = isReverse
            ? (currentCard.backAudios?.length ? currentCard.backAudios : [currentCard.backAudio].filter(Boolean) as string[])
            : (currentCard.frontAudios?.length ? currentCard.frontAudios : [currentCard.frontAudio].filter(Boolean) as string[]);
        const aAuds = isReverse
            ? (currentCard.frontAudios?.length ? currentCard.frontAudios : [currentCard.frontAudio].filter(Boolean) as string[])
            : (currentCard.backAudios?.length ? currentCard.backAudios : [currentCard.backAudio].filter(Boolean) as string[]);

        const base = { qImage: qImg, aImage: aImg, qAudio: qAud, aAudio: aAud, qAudios: qAuds, aAudios: aAuds };

        // Cloze detection: {{text}} patterns
        // BUG FIX: Use a non-global regex for test() to avoid advancing lastIndex
        const hasCloze = /\{\{.+?\}\}/.test(rawQ);

        if (hasCloze) {
            const clozeGlobal = /\{\{(.+?)\}\}/g;

            // Helper to parse cloze and build React nodes
            const parseCloze = (text: string, renderMatch: (match: string, key: number) => React.ReactNode) => {
                const parts: React.ReactNode[] = [];
                let lastIdx = 0, keyIdx = 0, m: RegExpExecArray | null;
                const re = /\{\{(.+?)\}\}/g;
                while ((m = re.exec(text)) !== null) {
                    if (m.index > lastIdx) parts.push(text.slice(lastIdx, m.index));
                    parts.push(renderMatch(m[1], keyIdx++));
                    lastIdx = re.lastIndex;
                }
                if (lastIdx < text.length) parts.push(text.slice(lastIdx));
                return <>{parts}</>;
            };

            return {
                ...base,
                question: rawQ.replace(clozeGlobal, '[...]'),
                answer: rawA || rawQ.replace(/\{\{(.+?)\}\}/g, '$1'),
                isCloze: true,
                clozeQuestion: parseCloze(rawQ, (_text, key) =>
                    <span key={key} style={{ display: 'inline-block', padding: '2px 16px', background: 'rgba(76,141,255,0.15)', borderRadius: 8, color: C.primary, fontWeight: 800, borderBottom: `2px dashed var(--primary)`, minWidth: 60, textAlign: 'center' }}>...</span>
                ),
                clozeAnswer: parseCloze(rawQ, (text, key) =>
                    <span key={key} style={{ display: 'inline-block', padding: '2px 12px', background: 'rgba(52,211,153,0.2)', borderRadius: 8, color: '#34D399', fontWeight: 800, border: '1px solid rgba(52,211,153,0.4)' }}>{text}</span>
                ),
            };
        }

        return { ...base, question: rawQ, answer: rawA, isCloze: false, clozeQuestion: rawQ, clozeAnswer: rawA };
    }, [currentCard, studyMode]);

    const { question, answer, qImage, aImage, qAudio, aAudio, qAudios, aAudios, isCloze, clozeQuestion, clozeAnswer } = cardDisplay;

    const isRepeat = useMemo(() => {
        if (!currentCard || currentIdx === 0) return false;
        return deck.slice(0, currentIdx).some(c => c.id === currentCard.id);
    }, [currentCard, currentIdx, deck]);

    useEffect(() => {
        if (currentCard) {
            // 1. Coleta todas as opções
            const correctAnswer = studyMode === 'reverse' ? currentCard.front : currentCard.back;
            const wrongOptions = currentCard.wrongOptions && currentCard.wrongOptions.length > 0 ? currentCard.wrongOptions : [];

            if (wrongOptions.length === 0) {
                setMcOptions([]);
                setSelectedMc(null);
                return;
            }

            const all = [correctAnswer, ...wrongOptions];
            setMcOptions(shuffleArray(all));
        } else {
            setMcOptions([]);
        }
        setSelectedMc(null);
    }, [currentIdx, currentCard, studyMode]);

    // Auto-play front audio when card appears
    useEffect(() => {
        if (!currentCard || isComplete || isFlipped) return;

        if (qAudios && qAudios.length > 0 && settings.autoPlayFrontAudio !== false) {
            playSequentialAudios(qAudios, settings.flashcardsVolume ?? 0.6);
        }
    }, [currentIdx, isFlipped, isComplete, qAudios, settings.autoPlayFrontAudio]);

    // Auto-play back audio when card is flipped
    useEffect(() => {
        if (!currentCard || isComplete || !isFlipped) return;

        if (aAudios && aAudios.length > 0 && settings.autoPlayBackAudio !== false) {
            playSequentialAudios(aAudios, settings.flashcardsVolume ?? 0.6);
        }
    }, [currentIdx, isFlipped, isComplete, aAudios, settings.autoPlayBackAudio]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isComplete) return;
            if (e.code === 'Space') {
                e.preventDefault();
                handleFlip();
            } else if (isFlipped && !answered) {
                if (e.key === '1') handleAnswer(false);
                if (e.key === '2') handleAnswer(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isFlipped, answered, isComplete, currentCard]);

    const handleFlip = () => {
        if (!answered) setIsFlipped(!isFlipped);
    };

    const handleAnswer = (isCorrect: boolean, selectedValue?: string) => {
        if (!currentCard) return;
        setReviewedIds(prev => new Set(prev).add(currentCard.id));
        if (selectedValue) {
            setSelectedMc(selectedValue);
            setIsFlipped(true);
        }

        if (isCorrect) {
            setShowCeleb(true);
            setTimeout(() => setShowCeleb(false), 1500);
            correctAudioObj.volume = settings.flashcardsVolume ?? 0.6;
            correctAudioObj.currentTime = 0; // Reseta para caso o áudio anterior ainda esteja tocando
            correctAudioObj.play().catch(e => console.error('Erro ao reproduzir:', e));
        } else {
            wrongAudioObj.volume = settings.flashcardsVolume ?? 0.6;
            wrongAudioObj.currentTime = 0;
            wrongAudioObj.play().catch(e => console.error('Erro ao reproduzir:', e));

            // Adiciona o card ao final do deck para repetir depois
            setDeck(prev => [...prev, currentCard]);
        }

        reviewFlashcard(currentCard.id, isCorrect ? 2 : 0);

        setSessionStats(prev => ({
            total: prev.total + 1,
            correct: prev.correct + (isCorrect ? 1 : 0),
            wrong: prev.wrong + (isCorrect ? 0 : 1),
        }));

        setAnswered(true);
        setLastAnswer(isCorrect ? 'correct' : 'wrong');

        // Delayed transition to next card
        setTimeout(() => {
            if (currentIdx < deck.length - 1 || !isCorrect) {
                setExitAnim(true);
                setTimeout(() => {
                    setCurrentIdx(prev => prev + 1);
                    setIsFlipped(false);
                    setAnswered(false);
                    setLastAnswer(null);
                    setExitAnim(false);
                }, 250);
            } else {
                setIsComplete(true);
            }
        }, selectedValue ? 1200 : 400);
    };

    const handleSpeak = (e: React.MouseEvent) => {
        e.stopPropagation();
        const audioData = isFlipped ? aAudios : qAudios;
        if (audioData && audioData.length > 0) {
            playSequentialAudios(audioData, settings.flashcardsVolume ?? 0.6);
        }
    };

    const progressPercent = deck.length > 0 ? ((currentIdx + (answered ? 1 : 0)) / deck.length) * 100 : 0;

    const handleExit = () => {
        if (reviewedIds.size > 0) {
            moveFlashcardsToEnd(Array.from(reviewedIds));
        }
        onExit();
    };

    if (isComplete) {
        const accuracy = sessionStats.total > 0 ? Math.round((sessionStats.correct / sessionStats.total) * 100) : 0;
        return (
            <div style={{ padding: '40px 0', textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{
                    width: 100, height: 100, borderRadius: '50%', margin: '0 auto 24px',
                    background: accuracy >= 70 ? `linear-gradient(135deg, #34D399, #059669)` : `linear-gradient(135deg, #F59E0B, #D97706)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: accuracy >= 70 ? '0 8px 32px rgba(52, 211, 153, 0.3)' : '0 8px 32px rgba(245, 158, 11, 0.3)',
                }}>
                    <Award size={48} color="white" />
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: 700, color: C.text, marginBottom: 8 }}>
                    {accuracy >= 80 ? 'Excelente! 🎉' : accuracy >= 50 ? 'Bom trabalho! 💪' : 'Continue praticando! 📚'}
                </h2>
                <p style={{ fontSize: '1.1rem', color: C.muted, marginBottom: 40 }}>
                    Você revisou {sessionStats.total} {sessionStats.total === 1 ? 'card' : 'cards'}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, maxWidth: 500, margin: '0 auto 40px', width: '100%' }}>
                    {[
                        { label: 'Precisão', value: `${accuracy}%`, icon: <Target size={20} />, color: accuracy >= 70 ? '#34D399' : '#FBBF24' },
                        { label: 'Acertos', value: sessionStats.correct, icon: <Check size={20} />, color: '#34D399' },
                        { label: 'Erros', value: sessionStats.wrong, icon: <X size={20} />, color: '#EF4444' },
                    ].map((stat, i) => (
                        <div key={i} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: '24px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                            <div style={{ color: stat.color }}>{stat.icon}</div>
                            <span style={{ fontSize: '1.75rem', fontWeight: 800, color: C.text }}>{stat.value}</span>
                            <span style={{ fontSize: '0.8rem', color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>{stat.label}</span>
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                    <button onClick={() => { setDeck([...cards]); setCurrentIdx(0); setIsComplete(false); }} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 28px', borderRadius: 12, border: `1px solid ${C.border}`, background: C.surface, color: C.text, cursor: 'pointer', fontSize: '1rem', fontWeight: 600 }}>
                        <RotateCcw size={18} /> Estudar Novamente
                    </button>
                    <button onClick={handleExit} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 28px', borderRadius: 12, border: 'none', background: C.primary, color: 'white', cursor: 'pointer', fontSize: '1rem', fontWeight: 600 }}>
                        Concluir
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', position: 'relative' }}>
            <AnimatePresence>
                {showCeleb && !settings.disableFlashcardsCeleb && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.2, 0, 0.2, 0, 0.2, 0] }}
                        transition={{ duration: 1.5, times: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1], ease: "easeInOut" }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: '#34D399',
                            zIndex: 0,
                            pointerEvents: 'none'
                        }}
                    />
                )}
            </AnimatePresence>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 20, position: 'relative', zIndex: 1 }}>
                <button onClick={handleExit} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={20} />
                </button>
                <div style={{ display: 'flex', gap: 8 }}>
                    {currentCard && (currentCard.frontAudios?.length || currentCard.frontAudio) && (
                        <button
                            onClick={() => {
                                const audios = currentCard.frontAudios?.length ? currentCard.frontAudios : [currentCard.frontAudio].filter(Boolean) as string[];
                                playSequentialAudios(audios, settings.flashcardsVolume ?? 0.6);
                            }}
                            style={{ padding: '6px 12px', borderRadius: 8, border: `1px solid ${C.border}`, background: C.surface, color: C.primary, fontSize: '0.7rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                        >
                            <Volume2 size={14} /> Frente
                        </button>
                    )}
                    {currentCard && (currentCard.backAudios?.length || currentCard.backAudio) && (
                        <button
                            onClick={() => {
                                const audios = currentCard.backAudios?.length ? currentCard.backAudios : [currentCard.backAudio].filter(Boolean) as string[];
                                playSequentialAudios(audios, settings.flashcardsVolume ?? 0.6);
                            }}
                            style={{ padding: '6px 12px', borderRadius: 8, border: `1px solid ${C.border}`, background: C.surface, color: C.primary, fontSize: '0.7rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                        >
                            <Volume2 size={14} /> Verso
                        </button>
                    )}
                </div>
                <div style={{ display: 'flex', background: C.surface, borderRadius: 10, padding: 4, border: `1px solid ${C.border}`, marginLeft: 'auto' }}>
                    <button onClick={() => setStudyMode('normal')} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: studyMode === 'normal' ? C.primaryDim : 'transparent', color: studyMode === 'normal' ? C.primary : C.muted, fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>Normal</button>
                    <button onClick={() => setStudyMode('reverse')} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: studyMode === 'reverse' ? C.primaryDim : 'transparent', color: studyMode === 'reverse' ? C.primary : C.muted, fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>Reverso</button>
                </div>
                <div style={{ flex: 1, height: 8, borderRadius: 4, background: C.surface, overflow: 'hidden', maxWidth: 200 }}>
                    <div style={{ height: '100%', borderRadius: 4, background: C.primary, width: `${progressPercent}%`, transition: 'width 0.4s ease' }} />
                </div>
                <span style={{ fontSize: '0.9rem', color: C.faint, fontWeight: 700, minWidth: 60, textAlign: 'right' }}>
                    {currentIdx + 1} / {deck.length}
                </span>
            </div>

            {/* Nova posição da comemoração: entre a barra e o card */}
            <div style={{ position: 'relative', height: 0, width: '100%', zIndex: 100 }}>
                <AnimatePresence>
                    {showCeleb && !settings.disableFlashcardsCeleb && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }}
                            style={{
                                position: 'absolute',
                                top: 20,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 10,
                                pointerEvents: 'none',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: [0, 1.2, 1] }}
                                transition={{ duration: 0.5, ease: "backOut" }}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(12px)',
                                    WebkitBackdropFilter: 'blur(12px)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    padding: '12px 32px',
                                    borderRadius: '24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                    boxShadow: '0 12px 40px rgba(0,0,0,0.15), inset 0 0 20px rgba(255,255,255,0.1)',
                                }}
                            >
                                <span style={{ fontSize: '1.5rem' }}>✨</span>
                                <span style={{
                                    fontSize: '1.4rem',
                                    fontWeight: 900,
                                    background: 'linear-gradient(90deg, #10B981, #34D399, #10B981)',
                                    backgroundSize: '200% auto',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    letterSpacing: '4px',
                                    animation: 'shimmer 3s linear infinite'
                                }}>
                                    PERFEITO!
                                </span>
                                <span style={{ fontSize: '1.5rem' }}>✨</span>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Confetes subindo do Bottom */}
            <AnimatePresence>
                {showCeleb && !settings.disableFlashcardsCeleb && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 99, pointerEvents: 'none' }}>
                        {confettiPieces.map((piece, i) => (
                            <motion.div
                                key={i}
                                initial={{ y: '110vh', x: `${piece.xStart}vw`, opacity: 1, scale: 0, rotate: 0 }}
                                animate={{
                                    y: '-10vh',
                                    x: `${piece.xStart + piece.xDrift}vw`,
                                    opacity: [1, 1, 0.5, 0],
                                    scale: [0, 1, 1.2, 0.8],
                                    rotate: 720
                                }}
                                transition={{ duration: piece.duration, delay: piece.delay, ease: "easeOut" }}
                                style={{
                                    position: 'absolute',
                                    width: piece.w,
                                    height: piece.h,
                                    borderRadius: piece.round ? '50%' : '2px',
                                    backgroundColor: piece.color,
                                    boxShadow: `0 0 15px ${piece.color}60`
                                }}
                            />
                        ))}
                    </div>
                )}
            </AnimatePresence>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                {/* Espaço do card */}

                <div style={{ minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, width: '100%', maxWidth: 640 }}>
                    {qImage && !isFlipped && <p style={{ fontSize: '1.5rem', fontWeight: 800, color: C.text, textAlign: 'center', lineHeight: 1.4, animation: 'fadeIn 0.3s' }}>{question}</p>}
                    {aImage && isFlipped && <p style={{ fontSize: '1.5rem', fontWeight: 800, color: C.text, textAlign: 'center', lineHeight: 1.4, animation: 'fadeIn 0.3s' }}>{answer}</p>}
                </div>

                <div onClick={handleFlip} style={{ perspective: '1200px', width: '100%', maxWidth: 640, height: 400, cursor: 'pointer', marginBottom: 40, opacity: exitAnim ? 0 : 1, transform: exitAnim ? 'translateX(-30px)' : 'translateX(0)', transition: 'all 0.3s ease' }}>
                    <div style={{ position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                        <div style={{ position: 'absolute', inset: 0, borderRadius: 24, padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden', background: `linear-gradient(145deg, ${C.surface}, ${C.hover})`, border: `1px solid ${C.border}`, boxShadow: '0 20px 50px rgba(0,0,0,0.15)', overflow: 'hidden' }}>
                            {qImage && (
                                <>
                                    <img src={qImage} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)' }} />
                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)' }} />
                                </>
                            )}
                            <div style={{ position: 'absolute', top: 20, left: 24, fontSize: '0.75rem', color: qImage ? 'white' : C.faint, textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, zIndex: 2 }}>
                                <BookOpen size={14} /> {studyMode === 'reverse' ? 'Resposta' : 'Pergunta'}
                                {isCloze && <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 6, background: 'rgba(76,141,255,0.15)', color: C.primary, fontSize: '0.6rem', fontWeight: 900 }}>CLOZE</span>}
                                {isRepeat && <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 6, background: 'rgba(245,158,11,0.15)', color: '#F59E0B', fontSize: '0.6rem', fontWeight: 900 }}>REFORÇO</span>}
                            </div>
                            {qAudio && (
                                <button onClick={handleSpeak} style={{ position: 'absolute', top: 16, right: 20, width: 36, height: 36, borderRadius: 10, border: `1px solid ${qImage ? 'rgba(255,255,255,0.2)' : C.border}`, background: qImage ? 'rgba(0,0,0,0.3)' : C.surface, color: qImage ? 'white' : C.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}><Volume2 size={18} /></button>
                            )}

                            {!qImage && <p style={{ fontSize: '1.75rem', fontWeight: 700, color: C.text, textAlign: 'center', lineHeight: 1.5, zIndex: 2 }}>{isCloze ? clozeQuestion : question}</p>}

                            <div style={{ position: 'absolute', bottom: 24, color: qImage ? 'white' : C.faint, fontSize: '0.85rem', zIndex: 2, opacity: 0.8 }}>{isCloze ? 'Preencha as lacunas mentalmente' : 'Clique para revelar'}</div>
                        </div>
                        <div style={{ position: 'absolute', inset: 0, borderRadius: 24, padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: `linear-gradient(145deg, ${C.primaryDim}, ${C.surface})`, border: `1px solid ${C.primary}`, boxShadow: '0 20px 50px rgba(0,0,0,0.15)', overflow: 'hidden' }}>
                            {aImage && (
                                <>
                                    <img src={aImage} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)' }} />
                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)' }} />
                                </>
                            )}
                            <div style={{ position: 'absolute', top: 20, left: 24, fontSize: '0.75rem', color: aImage ? 'white' : C.primary, textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, zIndex: 2 }}>
                                <Sparkles size={14} /> {studyMode === 'reverse' ? 'Pergunta' : 'Resposta'}
                                {isRepeat && <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 6, background: 'rgba(245,158,11,0.15)', color: '#F59E0B', fontSize: '0.6rem', fontWeight: 900 }}>REFORÇO</span>}
                            </div>
                            {aAudio && (
                                <button onClick={handleSpeak} style={{ position: 'absolute', top: 16, right: 20, width: 36, height: 36, borderRadius: 10, border: `1px solid ${aImage ? 'rgba(255,255,255,0.2)' : C.primaryDim}`, background: aImage ? 'rgba(0,0,0,0.3)' : C.bg, color: aImage ? 'white' : C.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}><Volume2 size={18} /></button>
                            )}

                            {!aImage && <p style={{ fontSize: '1.75rem', fontWeight: 700, color: C.text, textAlign: 'center', lineHeight: 1.5, zIndex: 2 }}>{isCloze ? clozeAnswer : answer}</p>}
                        </div>
                    </div>
                </div>

                <div style={{ width: '100%', maxWidth: 640 }}>
                    {mcOptions.length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            {mcOptions.map((opt, i) => {
                                const isCorrect = opt === (studyMode === 'reverse' ? currentCard?.front : currentCard?.back);
                                const isSelected = selectedMc === opt;
                                let statusStyles: React.CSSProperties = { background: C.surface, border: C.border, color: C.text };
                                if (answered) {
                                    if (isCorrect) statusStyles = { background: 'rgba(52,211,153,0.15)', border: '#34D399', color: '#34D399' };
                                    else if (isSelected) statusStyles = { background: 'rgba(239,68,68,0.15)', border: '#EF4444', color: '#EF4444' };
                                }
                                return (
                                    <button key={i} disabled={answered} onClick={() => handleAnswer(isCorrect, opt)} style={{ padding: '24px 16px', borderRadius: 16, border: `1px solid ${statusStyles.border}`, background: statusStyles.background, color: statusStyles.color, fontSize: '1.1rem', fontWeight: 600, cursor: answered ? 'default' : 'pointer', transition: 'all 0.2s' }}>{opt}</button>
                                );
                            })}
                        </div>
                    ) : isFlipped && !answered ? (
                        <div style={{ display: 'flex', gap: 20 }}>
                            <button onClick={() => handleAnswer(false)} style={{ flex: 1, padding: '20px', borderRadius: 16, background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid #EF4444', fontSize: '1.25rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                                <X size={24} /> Errei
                            </button>
                            <button onClick={() => handleAnswer(true)} style={{ flex: 1, padding: '20px', borderRadius: 16, background: 'rgba(52,211,153,0.1)', color: '#34D399', border: '1px solid #34D399', fontSize: '1.25rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                                <Check size={24} /> Acertei
                            </button>
                        </div>
                    ) : null}
                </div>
            </div >
        </div >
    );
}

// ======================== CREATE FORM ========================
function CreateCardForm({ onClose, initialLevel, notebookId }: { onClose: () => void, initialLevel?: number, notebookId: string }) {
    const { createFlashcard, notebooks, activePageId, addFlashcardCategory, flashcards, flashcardCategories } = useAppStore();
    const [front, setFront] = useState('');
    const [back, setBack] = useState('');
    const selectedNotebook = notebookId;
    const [category, setCategory] = useState('');
    const [isAddingNewCat, setIsAddingNewCat] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [wrong1, setWrong1] = useState('');
    const [wrong2, setWrong2] = useState('');
    const [wrong3, setWrong3] = useState('');
    const [frontImage, setFrontImage] = useState<string | undefined>();
    const [backImage, setBackImage] = useState<string | undefined>();
    const [frontAudios, setFrontAudios] = useState<string[]>([]);
    const [backAudios, setBackAudios] = useState<string[]>([]);
    const [level, setLevel] = useState<number>(initialLevel || 1);
    const [audioTarget, setAudioTarget] = useState<'front' | 'back' | null>(null);

    // Preview state
    const [isPreviewFlipped, setIsPreviewFlipped] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    const notebookCategories = useMemo(() => {
        const cats = flashcards.filter(f => f.notebookId === selectedNotebook && f.category).map(f => f.category as string);
        const predefined = flashcardCategories.filter(c => !c.notebookId || c.notebookId === selectedNotebook).map(c => c.name);
        return Array.from(new Set([...cats, ...predefined])).sort();
    }, [flashcards, selectedNotebook, flashcardCategories]);

    const inputStyle: React.CSSProperties = { ...INPUT_BASE, padding: '14px 16px', fontSize: '1rem' };

    const handleImageUpload = (side: 'front' | 'back') =>
        triggerFileUpload('image/*', (b64) => side === 'front' ? setFrontImage(b64) : setBackImage(b64));

    const handleAudioUpload = (side: 'front' | 'back') =>
        triggerMultipleFileUpload('audio/*', (files) => {
            const addedAudios = files.map(f => {
                const added = useAppStore.getState().addToAudioLibrary(`Áudio ${side === 'front' ? 'Frente' : 'Verso'} - ${front.substring(0, 10) || 'Novo'}...`, f.base64, selectedNotebook);
                return added.data;
            });
            side === 'front' ? setFrontAudios(prev => [...prev, ...addedAudios]) : setBackAudios(prev => [...prev, ...addedAudios]);
        });

    const handleSubmit = () => {
        if (!front.trim() || !back.trim()) return;

        setIsCreating(true);
        const wrongs = [wrong1.trim(), wrong2.trim(), wrong3.trim()].filter(w => w !== '');
        let finalCat = category;
        if (isAddingNewCat && newCatName.trim()) {
            addFlashcardCategory(newCatName.trim(), selectedNotebook);
            finalCat = newCatName.trim();
        }

        // Delay to show animation
        setTimeout(() => {
            (createFlashcard as any)(front.trim(), back.trim(), activePageId || '', selectedNotebook, [], wrongs.length > 0 ? wrongs : undefined, finalCat || undefined, { frontImage, backImage, frontAudio: frontAudios.length > 0 ? frontAudios[0] : undefined, backAudio: backAudios.length > 0 ? backAudios[0] : undefined, frontAudios, backAudios }, level);
            onClose();
        }, 600);
    };

    return (
        <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.4s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 24 }}>
                <button onClick={onClose} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s' }}>
                    <ArrowLeft size={20} />
                </button>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: C.text }}>Criar Flashcard</h2>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: '1.2fr 1fr',
                gap: 40,
                maxWidth: 1000,
                width: '100%',
                margin: '0 auto',
                paddingBottom: 40
            }}>
                {/* FORM COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        {/* Notebook fixed */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 8, color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>Categoria</label>
                            {!isAddingNewCat ? (
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <CustomSelect
                                        value={category}
                                        onChange={setCategory}
                                        options={[
                                            { value: '', label: 'Sem categoria' },
                                            ...notebookCategories.map(cat => ({ value: cat, label: cat }))
                                        ]}
                                        style={{ flex: 1 }}
                                        icon={<Hash size={16} />}
                                    />
                                    <button onClick={() => setIsAddingNewCat(true)} style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, border: `1px dashed ${C.border}`, background: 'transparent', color: C.primary, cursor: 'pointer' }}><Plus size={20} /></button>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <input autoFocus value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="Nova..." style={{ ...inputStyle, flex: 1 }} />
                                    <button onClick={() => setIsAddingNewCat(false)} style={{ width: 48, borderRadius: 12, border: `1px solid ${C.border}`, color: C.muted, background: 'transparent', cursor: 'pointer' }}><X size={18} /></button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Level managed via map */}

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>Pergunta (Frente)</label>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <button onClick={() => setAudioTarget('front')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${frontAudios.length ? C.primary : C.border}`, background: frontAudios.length ? C.primaryDim : 'transparent', color: frontAudios.length ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }} title="Selecionar da Biblioteca">
                                        <Library size={14} /> Bibl.
                                    </button>
                                    <button onClick={() => handleAudioUpload('front')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${frontAudios.length ? C.primary : C.border}`, background: frontAudios.length ? C.primaryDim : 'transparent', color: frontAudios.length ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }} title="Upload do Dispositivo">
                                        <Volume2 size={14} /> {frontAudios.length ? `Adicionar+ (${frontAudios.length})` : 'Upload'}
                                    </button>
                                </div>
                                <button onClick={() => handleImageUpload('front')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${frontImage ? C.primary : C.border}`, background: frontImage ? C.primaryDim : 'transparent', color: frontImage ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }}>
                                    <ImageIcon size={14} /> {frontImage ? 'Trocar Imagem' : 'Adicionar Imagem'}
                                </button>
                            </div>
                        </div>
                        <textarea
                            value={front}
                            onChange={e => setFront(e.target.value)}
                            onFocus={() => setIsPreviewFlipped(false)}
                            rows={3}
                            style={{ ...inputStyle, resize: 'none', border: !isPreviewFlipped ? `1px solid ${C.primary}` : `1px solid ${C.border}` }}
                            placeholder="O que você quer aprender?"
                        />
                        {frontAudios.length > 0 && (
                            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {frontAudios.map((a, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, background: C.primaryDim, color: C.primary, padding: '4px 8px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 700 }}>
                                        <Volume2 size={12} /> Áudio {i + 1}
                                        <button onClick={() => setFrontAudios(prev => prev.filter((_, idx) => idx !== i))} style={{ background: 'transparent', border: 'none', color: C.danger, cursor: 'pointer', padding: 0 }}><X size={12} /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {frontImage && (
                            <div style={{ marginTop: 8, position: 'relative', width: 'fit-content' }}>
                                <img src={frontImage} style={{ maxWidth: 100, maxHeight: 100, borderRadius: 8, border: `1px solid ${C.border}` }} />
                                <button onClick={() => setFrontImage(undefined)} style={{ position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderRadius: '50%', background: C.danger, color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={12} /></button>
                            </div>
                        )}
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>Resposta (Verso)</label>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <button onClick={() => setAudioTarget('back')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${backAudios.length ? C.primary : C.border}`, background: backAudios.length ? C.primaryDim : 'transparent', color: backAudios.length ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }} title="Selecionar da Biblioteca">
                                        <Library size={14} /> Bibl.
                                    </button>
                                    <button onClick={() => handleAudioUpload('back')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${backAudios.length ? C.primary : C.border}`, background: backAudios.length ? C.primaryDim : 'transparent', color: backAudios.length ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }} title="Upload do Dispositivo">
                                        <Volume2 size={14} /> {backAudios.length ? `Adicionar+ (${backAudios.length})` : 'Upload'}
                                    </button>
                                </div>
                                <button onClick={() => handleImageUpload('back')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, border: `1px solid ${backImage ? C.primary : C.border}`, background: backImage ? C.primaryDim : 'transparent', color: backImage ? C.primary : C.muted, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700 }}>
                                    <ImageIcon size={14} /> {backImage ? 'Trocar Imagem' : 'Adicionar Imagem'}
                                </button>
                            </div>
                        </div>
                        <textarea
                            value={back}
                            onChange={e => setBack(e.target.value)}
                            onFocus={() => setIsPreviewFlipped(true)}
                            rows={3}
                            style={{ ...inputStyle, resize: 'none', border: isPreviewFlipped ? `1px solid ${C.primary}` : `1px solid ${C.border}` }}
                            placeholder="A resposta correta..."
                        />
                        {backAudios.length > 0 && (
                            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {backAudios.map((a, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, background: C.primaryDim, color: C.primary, padding: '4px 8px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 700 }}>
                                        <Volume2 size={12} /> Áudio {i + 1}
                                        <button onClick={() => setBackAudios(prev => prev.filter((_, idx) => idx !== i))} style={{ background: 'transparent', border: 'none', color: C.danger, cursor: 'pointer', padding: 0 }}><X size={12} /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {backImage && (
                            <div style={{ marginTop: 8, position: 'relative', width: 'fit-content' }}>
                                <img src={backImage} style={{ maxWidth: 100, maxHeight: 100, borderRadius: 8, border: `1px solid ${C.border}` }} />
                                <button onClick={() => setBackImage(undefined)} style={{ position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderRadius: '50%', background: C.danger, color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={12} /></button>
                            </div>
                        )}
                    </div>

                    <div style={{ background: C.surface, padding: 20, borderRadius: 20, border: `1px solid ${C.border}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                            <Filter size={14} color={C.primary} />
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: C.primary, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                Opções para Múltipla Escolha
                            </label>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <input value={wrong1} onChange={e => setWrong1(e.target.value)} onFocus={() => setIsPreviewFlipped(true)} style={{ ...inputStyle, background: C.surface }} placeholder="Opção incorreta 1..." />
                            <input value={wrong2} onChange={e => setWrong2(e.target.value)} onFocus={() => setIsPreviewFlipped(true)} style={{ ...inputStyle, background: C.surface }} placeholder="Opção incorreta 2..." />
                            <input value={wrong3} onChange={e => setWrong3(e.target.value)} onFocus={() => setIsPreviewFlipped(true)} style={{ ...inputStyle, background: C.surface }} placeholder="Opção incorreta 3..." />
                        </div>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={!front.trim() || !back.trim() || isCreating}
                        style={{
                            marginTop: 10,
                            padding: '18px',
                            borderRadius: 16,
                            background: C.primary,
                            color: 'white',
                            border: 'none',
                            fontSize: '1.1rem',
                            fontWeight: 750,
                            cursor: 'pointer',
                            opacity: (!front.trim() || !back.trim()) ? 0.5 : 1,
                            transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 12,
                            boxShadow: '0 10px 30px rgba(76, 141, 255, 0.3)'
                        }}
                    >
                        {isCreating ? <Sparkles className="animate-spin" /> : <Plus size={20} />}
                        {isCreating ? 'Criando...' : 'Criar Flashcard'}
                    </button>

                    <AnimatePresence>
                        {audioTarget && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setAudioTarget(null)}>
                                <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} style={{ background: C.bg, borderRadius: 20, width: '100%', maxWidth: 450, boxShadow: '0 20px 40px rgba(0,0,0,0.2)', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                                    <AudioLibrarySelector
                                        onSelect={(data) => {
                                            if (audioTarget === 'front') setFrontAudios(prev => [...prev, data]);
                                            else setBackAudios(prev => [...prev, data]);
                                            setAudioTarget(null);
                                        }}
                                        onCancel={() => setAudioTarget(null)}
                                    />
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* PREVIEW COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 26 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: C.faint, textTransform: 'uppercase', letterSpacing: '1px' }}>Preview ao Vivo</label>
                        <button
                            onClick={() => setIsPreviewFlipped(!isPreviewFlipped)}
                            style={{ padding: '6px 12px', borderRadius: 8, background: C.surface, border: `1px solid ${C.border}`, fontSize: '0.75rem', color: C.primary, fontWeight: 700, cursor: 'pointer' }}
                        >
                            <RotateCcw size={12} style={{ marginRight: 6 }} /> Girar Preview
                        </button>
                    </div>

                    <div style={{
                        perspective: '1200px',
                        width: '100%',
                        height: 280,
                        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                        transform: isCreating ? 'translateY(-100px) scale(0) rotate(10deg)' : 'translateY(0) scale(1) rotate(0deg)',
                        opacity: isCreating ? 0 : 1
                    }}>
                        <div style={{
                            position: 'relative',
                            width: '100%',
                            height: '100%',
                            // Removida animação de virada conforme solicitado
                            transformStyle: 'preserve-3d',
                            transform: isPreviewFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                        }}>
                            {/* FRONT PREVIEW */}
                            <div style={{
                                position: 'absolute', inset: 0, borderRadius: 24, padding: 30,
                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                backfaceVisibility: 'hidden', background: `linear-gradient(145deg, ${C.surface}, ${C.hover})`,
                                border: `2px solid ${!isPreviewFlipped ? C.primary : C.border}`,
                                boxShadow: '0 20px 50px rgba(0,0,0,0.15)'
                            }}>
                                <div style={{ position: 'absolute', top: 20, left: 24, fontSize: '0.65rem', color: C.faint, textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <BookOpen size={12} /> Pergunta
                                </div>
                                <p style={{ fontSize: '1.25rem', fontWeight: 600, color: front ? C.text : C.faint, textAlign: 'center', lineHeight: 1.5, wordBreak: 'break-word' }}>
                                    {front || 'Seu texto de pergunta aparecerá aqui...'}
                                </p>
                            </div>

                            {/* BACK PREVIEW */}
                            <div style={{
                                position: 'absolute', inset: 0, borderRadius: 24, padding: 30,
                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                backfaceVisibility: 'hidden', transform: 'rotateY(180deg)',
                                background: `linear-gradient(145deg, ${C.primaryDim}, ${C.surface})`,
                                border: `2px solid ${isPreviewFlipped ? C.primary : C.border}`,
                                boxShadow: '0 20px 50px rgba(0,0,0,0.15)'
                            }}>
                                <div style={{ position: 'absolute', top: 20, left: 24, fontSize: '0.65rem', color: C.primary, textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Sparkles size={12} /> Resposta
                                </div>
                                <p style={{ fontSize: '1.25rem', fontWeight: 600, color: back ? C.text : C.faint, textAlign: 'center', lineHeight: 1.5, wordBreak: 'break-word' }}>
                                    {back || 'A resposta correta aparecerá aqui...'}
                                </p>

                                {(wrong1 || wrong2 || wrong3) && (
                                    <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                                        {[back, wrong1, wrong2, wrong3].filter(Boolean).slice(0, 4).map((opt, i) => (
                                            <div key={i} style={{ padding: '8px 12px', background: opt === back ? 'rgba(76,141,255,0.1)' : 'rgba(0,0,0,0.05)', border: `1px solid ${opt === back ? C.primaryDim : C.border}`, borderRadius: 10, fontSize: '0.8rem', color: C.text, textAlign: 'center' }}>
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div style={{ background: C.surface, borderRadius: 20, padding: 24, border: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: C.primary }}>
                            <Zap size={18} />
                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Dica Rápida</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: C.muted, lineHeight: 1.6 }}>
                            Tente manter as perguntas curtas e diretas. Se precisar de múltiplas opções, adicione-as abaixo para criar um card de <strong style={{ color: C.text }}>Múltipla Escolha</strong> automaticamente.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ======================== CATEGORIES ========================
function ManageCategories({ onClose }: { onClose: () => void }) {
    const { flashcardCategories, addFlashcardCategory, notebooks } = useAppStore();
    const [newCat, setNewCat] = useState('');
    const [selectedNb, setSelectedNb] = useState('');

    const handleAdd = () => {
        if (newCat.trim()) {
            addFlashcardCategory(newCat.trim(), selectedNb || undefined);
            setNewCat('');
        }
    };

    return (
        <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 24 }}>
                <button onClick={onClose} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={20} />
                </button>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Gerenciar Categorias</h2>
            </div>
            <div style={{ maxWidth: 500, width: '100%', margin: '0 auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 30 }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <input value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="Nome da categoria..." style={{ flex: 1, padding: '14px', borderRadius: 12, border: `1px solid ${C.border}`, background: C.surface, color: C.text }} onKeyDown={e => e.key === 'Enter' && handleAdd()} />
                        <button onClick={handleAdd} style={{ padding: '0 24px', borderRadius: 12, background: C.primary, color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}>Adicionar</button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 4px' }}>
                        <Book size={16} color={C.faint} />
                        <span style={{ fontSize: '0.8rem', color: C.faint, fontWeight: 600 }}>Caderno vinculado:</span>
                        <select
                            value={selectedNb}
                            onChange={e => setSelectedNb(e.target.value)}
                            style={{ flex: 1, background: 'transparent', border: 'none', color: C.primary, fontSize: '0.8rem', outline: 'none', fontWeight: 700, cursor: 'pointer' }}
                        >
                            <option value="">Global (Disponível em todos)</option>
                            {notebooks.map(nb => (
                                <option key={nb.id} value={nb.id}>{nb.title}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {flashcardCategories.map(cat => (
                        <CategoryItem key={`${cat.name}-${cat.notebookId}`} category={cat} />
                    ))}
                    {flashcardCategories.length === 0 && <p style={{ textAlign: 'center', color: C.faint, marginTop: 20 }}>Nenhuma categoria personalizada criada.</p>}
                </div>
            </div>
        </div>
    );
}

function CategoryItem({ category }: { category: FlashcardCategory }) {
    const { deleteFlashcardCategory, updateFlashcardCategory, notebooks } = useAppStore();
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(category.name);
    const [editNb, setEditNb] = useState(category.notebookId || '');

    const handleSave = () => {
        if (editName.trim()) {
            updateFlashcardCategory(category, editName.trim(), editNb || undefined);
        }
        setIsEditing(false);
    };

    const currentNotebook = notebooks.find(n => n.id === category.notebookId);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '16px 20px', borderRadius: 16, background: C.surface, border: `1px solid ${isEditing ? C.primary : C.border}`, transition: 'all 0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                    <Hash size={18} color={isEditing ? C.primary : C.faint} />
                    {isEditing ? (
                        <input
                            autoFocus
                            value={editName}
                            onChange={e => setEditName(e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: C.text, fontSize: '1rem', fontWeight: 600, outline: 'none', width: '100%' }}
                        />
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600 }}>{category.name}</span>
                            {currentNotebook && (
                                <span style={{ fontSize: '0.7rem', color: C.primary, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    {currentNotebook.title}
                                </span>
                            )}
                        </div>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    {isEditing ? (
                        <button onClick={handleSave} style={{ width: 36, height: 36, borderRadius: 10, background: C.primary, color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={18} /></button>
                    ) : (
                        <button onClick={() => setIsEditing(true)} style={{ width: 36, height: 36, borderRadius: 10, background: 'transparent', color: C.faint, border: 'none', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.color = C.primary} onMouseLeave={e => e.currentTarget.style.color = C.faint}><Edit3 size={18} /></button>
                    )}
                    <button onClick={() => confirm(`Excluir "${category.name}"?`) && deleteFlashcardCategory(category.name, category.notebookId)} style={{ width: 36, height: 36, borderRadius: 10, background: 'transparent', color: C.danger, border: 'none', cursor: 'pointer' }}><Trash2 size={18} /></button>
                </div>
            </div>

            {isEditing && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
                    <Book size={14} color={C.faint} />
                    <select
                        value={editNb}
                        onChange={e => setEditNb(e.target.value)}
                        style={{ flex: 1, background: 'transparent', border: 'none', color: C.muted, fontSize: '0.8rem', outline: 'none', fontWeight: 600 }}
                    >
                        <option value="">Global (Todos os cadernos)</option>
                        {notebooks.map(nb => (
                            <option key={nb.id} value={nb.id}>{nb.title}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
}

// ======================== AUDIO LIBRARY SELECTOR ========================
function AudioLibrarySelector({ onSelect, onCancel }: { onSelect: (data: string) => void, onCancel: () => void }) {
    const { audioLibrary, settings } = useAppStore();
    const [searchTerm, setSearchTerm] = useState('');

    const filtered = audioLibrary.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const playAudio = (data: string) => {
        const audio = new Audio(data);
        audio.volume = settings.flashcardsVolume ?? 0.6;
        audio.play().catch(err => console.error("Error playing library audio:", err));
    };

    return (
        <div style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: C.text }}>Selecionar da Biblioteca</h3>
                <button onClick={onCancel} style={{ border: 'none', background: 'transparent', color: C.muted, cursor: 'pointer', display: 'flex' }}><X size={20} /></button>
            </div>

            <div style={{ position: 'relative', marginBottom: 16 }}>
                <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: C.faint }} />
                <input
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Buscar áudios..."
                    style={{ ...INPUT_BASE, paddingLeft: 36, fontSize: '0.82rem' }}
                />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto', paddingRight: 4 }}>
                {filtered.map(item => (
                    <div key={item.id} onClick={() => onSelect(item.data)} style={{ padding: '10px 14px', borderRadius: 12, background: C.bg, border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = C.primary}
                        onMouseLeave={e => e.currentTarget.style.borderColor = C.border}
                    >
                        <button
                            onClick={(e) => { e.stopPropagation(); playAudio(item.data); }}
                            style={{ width: 32, height: 32, borderRadius: 8, background: C.primaryDim, border: 'none', color: C.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            <Volume2 size={16} />
                        </button>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                        </div>
                        <ChevronRight size={16} color={C.faint} />
                    </div>
                ))}
                {filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: 20, color: C.faint, fontSize: '0.8rem' }}>
                        {audioLibrary.length === 0 ? 'Sua biblioteca está vazia' : 'Nenhum áudio encontrado'}
                    </div>
                )}
            </div>
        </div>
    );
}

// ======================== AUDIO LIBRARY VIEW ========================
function AudioLibraryView({ onBack }: { onBack: () => void }) {
    const { audioLibrary, addToAudioLibrary, removeFromAudioLibrary, updateAudioLibraryItem, settings } = useAppStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');

    const filtered = audioLibrary.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const handleUpload = () => {
        triggerMultipleFileUpload('audio/*', (files) => {
            for (const f of files) {
                const name = f.name.replace(/\.[^/.]+$/, "");
                addToAudioLibrary(name, f.base64);
            }
        });
    };

    const playAudio = (data: string) => {
        const audio = new Audio(data);
        audio.volume = settings.flashcardsVolume ?? 0.6;
        audio.play().catch(err => console.error("Error playing library audio:", err));
    };

    const startRename = (item: any) => {
        setEditingId(item.id);
        setEditName(item.name);
    };

    const saveRename = () => {
        if (editingId && editName.trim()) {
            updateAudioLibraryItem(editingId, { name: editName.trim() });
            setEditingId(null);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: C.bg, animation: 'fadeIn 0.3s ease' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px', borderBottom: `1px solid ${C.border}` }}>
                <button onClick={onBack} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = C.hover}>
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: C.text, margin: 0 }}>Biblioteca de Áudio</h2>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: C.faint, fontWeight: 600 }}>{audioLibrary.length} arquivos salvos</p>
                </div>
                <button onClick={handleUpload} style={{ marginLeft: 'auto', padding: '10px 20px', borderRadius: 12, background: C.primary, color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 12px rgba(76, 141, 255, 0.2)' }}>
                    <Plus size={18} /> Adicionar Áudio
                </button>
            </div>

            {/* Content */}
            <div style={{ padding: '24px 32px', flex: 1, overflowY: 'auto' }}>
                <div style={{ position: 'relative', marginBottom: 24, maxWidth: 600 }}>
                    <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: C.faint }} />
                    <input
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Buscar áudios na biblioteca..."
                        style={{ ...INPUT_BASE, paddingLeft: 44, height: 48 }}
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                    {filtered.map(item => (
                        <div key={item.id} style={{ padding: 16, borderRadius: 20, background: C.surface, border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 16, transition: 'all 0.2s' }}>
                            <button
                                onClick={() => playAudio(item.data)}
                                style={{ width: 48, height: 48, borderRadius: 14, background: C.primaryDim, border: 'none', color: C.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.1s' }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                            >
                                <Volume2 size={24} />
                            </button>
                            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                                {editingId === item.id ? (
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <input
                                            autoFocus
                                            value={editName}
                                            onChange={e => setEditName(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && saveRename()}
                                            style={{ ...INPUT_BASE, padding: '6px 10px', fontSize: '0.85rem', flex: 1 }}
                                        />
                                        <button onClick={saveRename} style={{ width: 32, height: 32, borderRadius: 8, background: C.primary, color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={16} /></button>
                                        <button onClick={() => setEditingId(null)} style={{ width: 32, height: 32, borderRadius: 8, background: 'transparent', color: C.muted, border: `1px solid ${C.border}`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={16} /></button>
                                    </div>
                                ) : (
                                    <>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
                                            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.name}>
                                                {item.name}
                                            </div>
                                            <button onClick={() => startRename(item)} style={{ background: 'transparent', border: 'none', color: C.faint, cursor: 'pointer', padding: 4, borderRadius: 6 }} onMouseEnter={e => e.currentTarget.style.background = C.hover} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><Edit3 size={14} /></button>
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: C.faint }}>{new Date(item.createdAt).toLocaleDateString()}</div>
                                    </>
                                )}
                            </div>
                            <button
                                onClick={() => confirm(`Excluir o áudio "${item.name}"?`) && removeFromAudioLibrary(item.id)}
                                style={{ width: 36, height: 36, borderRadius: 10, background: 'transparent', border: 'none', color: C.danger, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.6, transition: 'all 0.2s' }}
                                onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}
                                onMouseLeave={e => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.background = 'transparent'; }}
                                title="Excluir"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '80px 40px', color: C.faint }}>
                        <div style={{ width: 80, height: 80, borderRadius: '50%', background: C.surface, border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', opacity: 0.5 }}>
                            <Volume2 size={40} />
                        </div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: C.text, marginBottom: 8 }}>{audioLibrary.length === 0 ? 'Sua biblioteca está vazia' : 'Áudio não encontrado'}</h3>
                        <p style={{ maxWidth: 300, margin: '0 auto', lineHeight: 1.5 }}>
                            {audioLibrary.length === 0 ? 'Adicione áudios que você usa com frequência para selecioná-los rapidamente ao criar novos cards.' : 'Tente buscar por outro nome ou limpe o filtro.'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

// ======================== STATISTICS ========================
function StatsDashboard({ flashcards, onClose, onStudyErrors }: { flashcards: Flashcard[], onClose: () => void, onStudyErrors: (cards: Flashcard[]) => void }) {
    const [tab, setTab] = useState<'stats' | 'difficulties'>('stats');
    const [errorRange, setErrorRange] = useState<3 | 7>(7);

    const stats = useMemo(() => {
        const total = flashcards.length;
        const streak3Plus = flashcards.filter(c => (c.streak || 0) >= 3).length;
        const streak5Plus = flashcards.filter(c => (c.streak || 0) >= 5).length;
        const newCards = flashcards.filter(c => !c.lastReviewed).length;

        // Group by category
        const byCat: Record<string, number> = {};
        flashcards.forEach(c => {
            const cat = c.category || 'Geral';
            byCat[cat] = (byCat[cat] || 0) + 1;
        });

        // Retention (very simplified)
        const avgStreak = total > 0 ? flashcards.reduce((acc, c) => acc + (c.streak || 0), 0) / total : 0;

        return { total, streak3Plus, streak5Plus, newCards, byCat, avgStreak };
    }, [flashcards]);

    const errorCards = useMemo(() => {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - errorRange);
        const cutoffISO = cutoff.toISOString();

        return flashcards
            .map(card => {
                const recentErrors = (card.errorHistory || []).filter(d => d >= cutoffISO);
                return { card, errorCount: recentErrors.length, lastError: recentErrors.length > 0 ? recentErrors[recentErrors.length - 1] : '' };
            })
            .filter(c => c.errorCount > 0)
            .sort((a, b) => b.errorCount - a.errorCount);
    }, [flashcards, errorRange]);

    const tabBtnStyle = (active: boolean): React.CSSProperties => ({
        padding: '10px 20px', borderRadius: 10, border: 'none', fontWeight: 800, fontSize: '0.85rem',
        background: active ? C.primary : 'transparent', color: active ? 'white' : C.muted,
        cursor: 'pointer', transition: 'all 0.2s', textTransform: 'uppercase', letterSpacing: '0.5px'
    });

    return (
        <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.4s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 24 }}>
                <button onClick={onClose} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={20} />
                </button>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: C.text, flex: 1 }}>Desempenho & Estatísticas</h2>
            </div>

            <div style={{ display: 'flex', gap: 6, marginBottom: 24, background: C.surface, padding: 4, borderRadius: 12, border: `1px solid ${C.border}`, width: 'fit-content' }}>
                <button onClick={() => setTab('stats')} style={tabBtnStyle(tab === 'stats')}>
                    <TrendingUp size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Desempenho
                </button>
                <button onClick={() => setTab('difficulties')} style={tabBtnStyle(tab === 'difficulties')}>
                    <AlertTriangle size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Dificuldades
                    {errorCards.length > 0 && <span style={{ marginLeft: 8, background: '#EF4444', color: 'white', padding: '2px 8px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 900 }}>{errorCards.length}</span>}
                </button>
            </div>

            {tab === 'stats' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 32, flex: 1, overflowY: 'auto', paddingRight: 8 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                            <div style={{ padding: '24px', borderRadius: 24, background: C.surface, border: `1px solid ${C.border}`, boxShadow: '0 8px 30px rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: C.primary, marginBottom: 16 }}>
                                    <TrendingUp size={20} /> <span style={{ fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Retenção Média</span>
                                </div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: C.text }}>{stats.avgStreak.toFixed(1)}</div>
                                <p style={{ fontSize: '0.8rem', color: C.faint, marginTop: 4 }}>Dias seguidos de acerto por card</p>
                            </div>
                            <div style={{ padding: '24px', borderRadius: 24, background: C.surface, border: `1px solid ${C.border}`, boxShadow: '0 8px 30px rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#F59E0B', marginBottom: 16 }}>
                                    <Star size={20} /> <span style={{ fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Cards Dominados</span>
                                </div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: C.text }}>{stats.streak5Plus}</div>
                                <p style={{ fontSize: '0.8rem', color: C.faint, marginTop: 4 }}>Cards com mais de 5 acertos seguidos</p>
                            </div>
                        </div>

                        <div style={{ padding: '32px', borderRadius: 24, background: C.surface, border: `1px solid ${C.border}` }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 24 }}>Distribuição por Categoria</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                {Object.entries(stats.byCat).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
                                    <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600 }}>
                                            <span>{cat}</span>
                                            <span style={{ color: C.faint }}>{count} cards</span>
                                        </div>
                                        <div style={{ height: 8, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden' }}>
                                            <div style={{ height: '100%', background: C.primary, width: `${(count / stats.total) * 100}%`, borderRadius: 4 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        <div style={{ padding: '32px', borderRadius: 24, background: C.primary, color: 'white', display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Visão Geral</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: 12 }}>
                                    <span>Novos (Nunca vistos)</span>
                                    <span style={{ fontWeight: 800 }}>{stats.newCards}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: 12 }}>
                                    <span>Em aprendizado</span>
                                    <span style={{ fontWeight: 800 }}>{stats.total - stats.newCards - stats.streak5Plus}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 4 }}>
                                    <span>Masterizados</span>
                                    <span style={{ fontWeight: 800 }}>{stats.streak5Plus}</span>
                                </div>
                            </div>
                            <div style={{ marginTop: 20, textAlign: 'center' }}>
                                <div style={{ fontSize: '3rem', fontWeight: 900 }}>{Math.round((stats.streak5Plus / stats.total) * 100) || 0}%</div>
                                <p style={{ fontSize: '0.8rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>Progresso de Estudo</p>
                            </div>
                        </div>

                        <div style={{ padding: '24px', borderRadius: 24, background: C.surface, border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(52,211,153,0.1)', color: '#34D399', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Check size={24} />
                            </div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Foco Sugerido</div>
                                <p style={{ fontSize: '0.8rem', color: C.faint, margin: 0 }}>Você está indo bem em <strong>{Object.keys(stats.byCat)[0] || 'Geral'}</strong>!</p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* ─── DIFICULDADES TAB ─── */
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ display: 'flex', background: C.surface, borderRadius: 10, padding: 4, border: `1px solid ${C.border}` }}>
                                <button onClick={() => setErrorRange(3)} style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: errorRange === 3 ? 'rgba(239,68,68,0.15)' : 'transparent', color: errorRange === 3 ? '#EF4444' : C.muted, fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer' }}>3 dias</button>
                                <button onClick={() => setErrorRange(7)} style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: errorRange === 7 ? 'rgba(239,68,68,0.15)' : 'transparent', color: errorRange === 7 ? '#EF4444' : C.muted, fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer' }}>7 dias</button>
                            </div>
                            <span style={{ fontSize: '0.85rem', color: C.faint }}>{errorCards.length} card{errorCards.length !== 1 ? 's' : ''} com erros</span>
                        </div>
                        {errorCards.length > 0 && (
                            <button
                                onClick={() => onStudyErrors(errorCards.map(e => e.card))}
                                style={{
                                    padding: '12px 24px', borderRadius: 14, background: '#EF4444', color: 'white', border: 'none',
                                    fontSize: '0.9rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
                                    boxShadow: '0 8px 24px rgba(239,68,68,0.3)', transition: 'all 0.2s'
                                }}
                            >
                                <Brain size={18} /> Praticar só os erros ({errorCards.length})
                            </button>
                        )}
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', paddingRight: 6 }}>
                        {errorCards.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {errorCards.map(({ card, errorCount, lastError }) => {
                                    const lastErrorDate = lastError ? new Date(lastError) : null;
                                    const timeSince = lastErrorDate ? (() => {
                                        const diff = Date.now() - lastErrorDate.getTime();
                                        const hours = Math.floor(diff / (1000 * 60 * 60));
                                        if (hours < 1) return 'Agora há pouco';
                                        if (hours < 24) return `${hours}h atrás`;
                                        return `${Math.floor(hours / 24)}d atrás`;
                                    })() : '';

                                    return (
                                        <div key={card.id} style={{
                                            padding: '20px 24px', borderRadius: 16, background: C.surface,
                                            border: `1px solid ${errorCount >= 3 ? 'rgba(239,68,68,0.3)' : C.border}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                            transition: 'all 0.2s'
                                        }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600, fontSize: '1.05rem', color: C.text }}>{card.front.replace(/\{\{(.+?)\}\}/g, '$1')}</div>
                                                <div style={{ fontSize: '0.85rem', color: C.muted, marginTop: 4 }}>{card.back}</div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 16 }}>
                                                {card.category && <span style={{ fontSize: '0.7rem', color: C.primary, background: C.primaryDim, padding: '3px 8px', borderRadius: 6, fontWeight: 700 }}>{card.category}</span>}
                                                <div style={{
                                                    display: 'flex', alignItems: 'center', gap: 6,
                                                    padding: '6px 12px', borderRadius: 10,
                                                    background: errorCount >= 3 ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.12)',
                                                    color: errorCount >= 3 ? '#EF4444' : '#F59E0B',
                                                }}>
                                                    <X size={14} />
                                                    <span style={{ fontWeight: 900, fontSize: '0.85rem' }}>{errorCount} erro{errorCount !== 1 ? 's' : ''}</span>
                                                </div>
                                                <span style={{ fontSize: '0.7rem', color: C.faint, minWidth: 60, textAlign: 'right' }}>{timeSince}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.faint, paddingTop: 80 }}>
                                <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'rgba(52,211,153,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                                    <Check size={48} color="#34D399" />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: C.text, marginBottom: 8 }}>Nenhum erro recente! 🎉</h3>
                                <p style={{ textAlign: 'center', maxWidth: 300, lineHeight: 1.6 }}>
                                    Nenhum card com erros nos últimos {errorRange} dias. Continue assim!
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
// ======================== MAP EDITOR ========================
// Organizer view - assign existing flashcards to map levels & phases

function MapEditorView({ flashcards, notebooks, filterNb, onClose, onAddCard }: {
    flashcards: Flashcard[],
    notebooks: any[],
    filterNb: string,
    onClose: () => void,
    onAddCard: (level: number) => void
}) {
    const { updateFlashcard, activeNotebookId, flashcardCategories, duplicateFlashcard, deleteFlashcard } = useAppStore();
    const filteredByNb = useMemo(() => flashcards.filter(c => !filterNb || c.notebookId === filterNb), [flashcards, filterNb]);
    const maxExistingLevel = Math.max(...filteredByNb.map(c => c.level || 0), 0);
    const numNodesToShow = Math.max(6, maxExistingLevel + 2);
    const nodeIndices = Array.from({ length: numNodesToShow }, (_, i) => i);

    const [expandedLevel, setExpandedLevel] = useState<number | null>(null);
    const [activePhase, setActivePhase] = useState<number>(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCatLocal, setFilterCatLocal] = useState('');

    const qInput: React.CSSProperties = { width: '100%', padding: '10px 14px', borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg, color: C.text, fontSize: '0.9rem', outline: 'none' };

    const allCategories = useMemo(() => {
        const fromCards = filteredByNb.filter(f => f.category).map(f => f.category as string);
        return Array.from(new Set(fromCards)).sort();
    }, [filteredByNb]);

    // Cards assigned to current expanded level
    const cardsInLevel = useMemo(() => {
        if (!expandedLevel) return [];
        return filteredByNb.filter(c => (c.level || 0) === expandedLevel);
    }, [filteredByNb, expandedLevel]);

    // Phases in this level
    const phasesInLevel = useMemo(() => {
        if (!expandedLevel) return [1];
        const phases = cardsInLevel.map(c => c.phase || 1);
        const unique = Array.from(new Set(phases)).sort((a, b) => a - b);
        return unique.length > 0 ? unique : [1];
    }, [cardsInLevel, expandedLevel]);

    const maxPhase = Math.max(...phasesInLevel, 0);

    // Cards in current active phase (filtered by search)
    const cardsInPhase = useMemo(() => {
        let cards = cardsInLevel.filter(c => (c.phase || 1) === activePhase);
        if (searchTerm) {
            const lower = searchTerm.toLowerCase();
            cards = cards.filter(c => c.front.toLowerCase().includes(lower) || c.back.toLowerCase().includes(lower));
        }
        return cards;
    }, [cardsInLevel, activePhase, searchTerm]);

    // Only unassigned cards (level 0 or undefined)
    const availableCards = useMemo(() => {
        if (!expandedLevel) return [];

        const uniqueCards = new Map<string, Flashcard>();
        filteredByNb.forEach(c => {
            const key = c.front + '|||' + c.back;
            if (!uniqueCards.has(key)) {
                uniqueCards.set(key, c);
            }
        });

        let cards = Array.from(uniqueCards.values());

        const inThisPhaseKeys = new Set(
            filteredByNb
                .filter(c => (c.level || 0) === expandedLevel && (c.phase || 1) === activePhase)
                .map(c => c.front + '|||' + c.back)
        );

        cards = cards.filter(c => !inThisPhaseKeys.has(c.front + '|||' + c.back));

        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            cards = cards.filter(c => c.front.toLowerCase().includes(lowerTerm) || c.back.toLowerCase().includes(lowerTerm));
        }
        if (filterCatLocal) cards = cards.filter(c => c.category === filterCatLocal);
        return cards;
    }, [filteredByNb, expandedLevel, activePhase, searchTerm, filterCatLocal]);

    const assignToPhase = (card: Flashcard, level: number, phase: number) => {
        if (card.level && card.level > 0) {
            duplicateFlashcard(card.id, { level, phase });
        } else {
            updateFlashcard(card.id, { level, phase });
        }
    };

    const removeFromLevel = (card: Flashcard) => {
        const siblings = filteredByNb.filter(c => c.front === card.front && c.back === card.back);
        if (siblings.length > 1) {
            deleteFlashcard(card.id);
        } else {
            updateFlashcard(card.id, { level: 0, phase: 0 });
        }
    };

    const moveToPhase = (cardId: string, newPhase: number) => {
        updateFlashcard(cardId, { phase: newPhase });
    };

    const addNewPhase = () => {
        const next = maxPhase + 1;
        setActivePhase(next);
    };

    return (
        <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 24 }}>
                <button onClick={onClose} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={20} /></button>
                <div style={{ flex: 1 }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Mapa de Jornada</h2>
                    <p style={{ color: C.faint, fontSize: '0.85rem' }}>Organize seus flashcards nos níveis e fases do mapa</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ padding: '8px 16px', borderRadius: 10, background: C.primaryDim, color: C.primary, fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <BookOpen size={14} /> {filteredByNb.length} cards total
                    </div>
                </div>
            </div>

            {/* Body - Map + Panel */}
            <div style={{ flex: 1, display: 'flex', gap: 32, overflow: 'hidden' }}>
                {/* Map Column */}
                <div style={{ flex: expandedLevel ? '0 0 280px' : 1, overflowY: 'auto', paddingBottom: 100, transition: 'flex 0.3s' }}>
                    <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 40 }}>
                        <svg style={{ position: 'absolute', top: 40, width: 200, height: (numNodesToShow - 1) * 120 + 64, overflow: 'visible', zIndex: 0 }}>
                            <path d={nodeIndices.map((_, i) => { const x = 100 + Math.sin(i * 1.4) * 80; const y = i * 120 + 32; if (i === 0) return `M ${x} ${y}`; const prevX = 100 + Math.sin((i - 1) * 1.4) * 80; const prevY = (i - 1) * 120 + 32; return `C ${prevX} ${(y + prevY) / 2}, ${x} ${(y + prevY) / 2}, ${x} ${y}`; }).join(' ')} fill="none" stroke={C.border} strokeWidth="10" strokeLinecap="round" strokeDasharray="1, 20" />
                        </svg>
                        {nodeIndices.map((levelIndex, i) => {
                            const phaseNumber = levelIndex + 1;
                            const chunk = filteredByNb.filter(c => (c.level || 0) === phaseNumber);
                            const offsetX = Math.sin(i * 1.4) * 80;
                            const isExpanded = expandedLevel === phaseNumber;
                            const masteredCount = chunk.filter(c => (c.streak || 0) >= 3).length;
                            const isCompleted = masteredCount === chunk.length && chunk.length > 0;
                            const phaseCount = chunk.length > 0 ? Math.max(...chunk.map(c => c.phase || 1)) : 0;
                            let bgColor: string = C.surface; let borderColor: string = C.border; let nodeColor: string = C.faint;
                            if (isCompleted) { bgColor = '#22C55E'; borderColor = '#16A34A'; nodeColor = '#fff'; }
                            else if (chunk.length > 0) { bgColor = C.primary; borderColor = C.primary; nodeColor = '#fff'; }
                            if (isExpanded) borderColor = '#8B5CF6';
                            return (
                                <div key={i} style={{ height: 64, marginBottom: 56, transform: `translateX(${offsetX}px)`, zIndex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
                                    <motion.div whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.92 }}
                                        onClick={() => { setExpandedLevel(isExpanded ? null : phaseNumber); setActivePhase(1); setSearchTerm(''); setFilterCatLocal(''); }}
                                        style={{ width: 64, height: 64, borderRadius: '50%', background: bgColor, border: `4px solid ${borderColor}`, boxShadow: isExpanded ? '0 0 0 8px rgba(139,92,246,0.2), 0 12px 24px rgba(0,0,0,0.15)' : '0 8px 16px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative', transition: 'box-shadow 0.3s' }}>
                                        {isCompleted ? <Star fill="#fff" color="#fff" size={26} /> : chunk.length > 0 ? <span style={{ fontWeight: 900, color: nodeColor, fontSize: '1.1rem' }}>{chunk.length}</span> : <Plus color={nodeColor} size={26} />}
                                        <div style={{ position: 'absolute', left: '100%', marginLeft: 16, top: '50%', transform: 'translateY(-50%)', background: isExpanded ? '#8B5CF6' : C.surface, color: isExpanded ? '#fff' : C.text, padding: '3px 10px', borderRadius: 10, border: `1px solid ${isExpanded ? '#8B5CF6' : C.border}`, fontSize: '0.7rem', fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', transition: 'all 0.2s' }}>Nível {phaseNumber}</div>
                                        {chunk.length > 0 && <div style={{ position: 'absolute', right: '100%', marginRight: 16, top: '50%', transform: 'translateY(-50%)', background: isCompleted ? '#16A34A' : C.primary, color: 'white', padding: '2px 8px', borderRadius: 8, fontSize: '0.6rem', fontWeight: 900, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}>{chunk.length} cards • {phaseCount} {phaseCount === 1 ? 'fase' : 'fases'}</div>}
                                    </motion.div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Side Panel */}
                <AnimatePresence>
                    {expandedLevel && (
                        <motion.div key="panel" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.surface, borderRadius: 24, border: `1px solid ${C.border}`, overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,0.08)' }}>

                            {/* Panel Header */}
                            <div style={{ padding: '16px 24px', borderBottom: `1px solid ${C.border}`, background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(76,141,255,0.05))' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{ width: 40, height: 40, borderRadius: 12, background: '#8B5CF6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: '1.1rem' }}>{expandedLevel}</div>
                                        <div><div style={{ fontWeight: 800, fontSize: '1.05rem' }}>Nível {expandedLevel}</div><div style={{ fontSize: '0.75rem', color: C.faint }}>{cardsInLevel.length} cards atribuídos</div></div>
                                    </div>
                                    <button onClick={() => setExpandedLevel(null)} style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: 'rgba(0,0,0,0.05)', color: C.faint, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={16} /></button>
                                </div>

                                {/* Phase tabs */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                    {phasesInLevel.map(ph => {
                                        const count = cardsInLevel.filter(c => (c.phase || 1) === ph).length;
                                        const isActive = activePhase === ph;
                                        return (
                                            <button key={ph} onClick={() => setActivePhase(ph)}
                                                style={{
                                                    padding: '6px 14px', borderRadius: 10,
                                                    border: `2px solid ${isActive ? '#8B5CF6' : C.border}`,
                                                    background: isActive ? 'rgba(139,92,246,0.1)' : 'transparent',
                                                    color: isActive ? '#8B5CF6' : C.text,
                                                    fontWeight: 800, fontSize: '0.75rem', cursor: 'pointer',
                                                    display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s'
                                                }}>
                                                Fase {ph}
                                                <span style={{ padding: '1px 6px', borderRadius: 6, background: isActive ? '#8B5CF6' : C.hover, color: isActive ? '#fff' : C.faint, fontSize: '0.65rem', fontWeight: 900 }}>{count}</span>
                                            </button>
                                        );
                                    })}
                                    <button onClick={addNewPhase}
                                        style={{ padding: '6px 10px', borderRadius: 10, border: `2px dashed ${C.border}`, background: 'transparent', color: C.faint, fontWeight: 800, fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.2s' }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#8B5CF6'; e.currentTarget.style.color = '#8B5CF6'; }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.faint; }}>
                                        <Plus size={12} /> Nova fase
                                    </button>
                                </div>
                            </div>

                            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                                {/* Cards IN this phase */}
                                <div style={{ padding: '16px 24px', borderBottom: `1px solid ${C.border}` }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase' as const, letterSpacing: '1px', color: '#8B5CF6', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Star size={12} /> Fase {activePhase} — Cards ({cardsInPhase.length})
                                    </div>
                                    {cardsInPhase.length === 0 ? (
                                        <div style={{ padding: '20px', textAlign: 'center', color: C.faint, fontSize: '0.85rem' }}>
                                            Nenhum card nesta fase. Adicione cards da lista abaixo.
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                            {cardsInPhase.map(card => (
                                                <motion.div key={card.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                                                    style={{ padding: '10px 14px', borderRadius: 10, background: C.bg, border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div style={{ fontWeight: 600, fontSize: '0.82rem', color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.front}</div>
                                                        <div style={{ fontSize: '0.72rem', color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.back}</div>
                                                    </div>
                                                    {card.category && <span style={{ fontSize: '0.55rem', color: C.primary, background: C.primaryDim, padding: '1px 5px', borderRadius: 4, fontWeight: 700, flexShrink: 0 }}>{card.category}</span>}
                                                    {/* Move to another phase */}
                                                    <CustomSelect
                                                        value={card.phase || 1}
                                                        onChange={val => moveToPhase(card.id, Number(val))}
                                                        options={phasesInLevel.map(ph => ({ value: ph, label: `F${ph}` }))}
                                                        style={{ width: 'auto', minWidth: 60 }}
                                                    />
                                                    <button onClick={() => removeFromLevel(card)} title="Remover"
                                                        style={{ width: 26, height: 26, borderRadius: 6, border: 'none', background: 'rgba(239,68,68,0.08)', color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
                                                        <Minus size={14} />
                                                    </button>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Available cards to assign */}
                                <div style={{ padding: '16px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase' as const, letterSpacing: '1px', color: C.faint, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <BookOpen size={12} /> Flashcards disponíveis ({availableCards.length})
                                    </div>

                                    {/* Search & filter */}
                                    <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                                        <div style={{ flex: 1, position: 'relative' }}>
                                            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: C.faint }} />
                                            <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Buscar cards..." style={{ ...qInput, paddingLeft: 34, fontSize: '0.82rem' }} />
                                        </div>
                                        <CustomSelect
                                            value={filterCatLocal}
                                            onChange={setFilterCatLocal}
                                            options={[
                                                { value: '', label: 'Todas cat.' },
                                                ...allCategories.map(cat => ({ value: cat, label: cat }))
                                            ]}
                                            style={{ flex: '0 0 140px' }}
                                        />
                                    </div>

                                    {availableCards.length === 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 20px', color: C.faint }}>
                                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(139,92,246,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}><BookOpen size={22} style={{ opacity: 0.3 }} /></div>
                                            <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{filteredByNb.length === 0 ? 'Nenhum flashcard criado' : 'Nenhum card encontrado'}</span>
                                            <span style={{ fontSize: '0.75rem', marginTop: 4 }}>{filteredByNb.length === 0 ? 'Crie flashcards primeiro e volte para organizá-los' : 'Tente outra busca ou filtro'}</span>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto', flex: 1 }}>
                                            {availableCards.map(card => (
                                                <motion.div key={card.id} layout
                                                    style={{ padding: '8px 12px', borderRadius: 8, background: C.bg, border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', transition: 'border 0.2s' }}
                                                    whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                                                    onClick={() => assignToPhase(card, expandedLevel, activePhase)}>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div style={{ fontWeight: 600, fontSize: '0.8rem', color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.front}</div>
                                                        <div style={{ fontSize: '0.7rem', color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.back}</div>
                                                    </div>
                                                    {card.category && <span style={{ fontSize: '0.55rem', color: C.primary, background: C.primaryDim, padding: '1px 5px', borderRadius: 4, fontWeight: 700, flexShrink: 0 }}>{card.category}</span>}
                                                    <div style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(139,92,246,0.08)', color: '#8B5CF6', fontSize: '0.6rem', fontWeight: 800, flexShrink: 0 }}>→ F{activePhase}</div>
                                                    <div style={{ width: 26, height: 26, borderRadius: 6, background: 'rgba(139,92,246,0.1)', color: '#8B5CF6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                        <Plus size={14} />
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}



// ======================== MAIN VIEW ========================
export function FlashcardsView() {
    const { setShowFlashcards, flashcards, notebooks, flashcardCategories, settings, updateSettings, checkFlashcardExpirations, syncAudiosToLibrary } = useAppStore();
    const layout = settings.flashcardLayout || 'list';
    const [view, setView] = useState<ViewMode>('notebooks');
    const [filterNb, setFilterNb] = useState('');
    const [filterCat, setFilterCat] = useState('');
    const [shuffled, setShuffled] = useState(false);
    const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
    const [errorDeck, setErrorDeck] = useState<Flashcard[]>([]);
    const [studyLimit, setStudyLimit] = useState<number | 'all'>('all');
    const [studyPhase, setStudyPhase] = useState<number>(1);
    const [targetLevel, setTargetLevel] = useState<number | undefined>(undefined);
    const [showExtraActions, setShowExtraActions] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        checkFlashcardExpirations();
        syncAudiosToLibrary();
    }, [checkFlashcardExpirations, syncAudiosToLibrary]);
    // Persistido via settings: flashcardLayout

    const filtered = useMemo(() => {
        let cards = flashcards.filter(c => (!filterNb || c.notebookId === filterNb) && (!filterCat || c.category === filterCat));
        if (searchTerm) {
            const lower = searchTerm.toLowerCase();
            cards = cards.filter(c =>
                c.front.toLowerCase().includes(lower) ||
                c.back.toLowerCase().includes(lower)
            );
        }
        return cards;
    }, [flashcards, filterNb, filterCat, searchTerm]);

    const hasCustomLevels = useMemo(() => filtered.some(c => (c.level || 0) > 0), [filtered]);
    const maxLevel = useMemo(() => hasCustomLevels ? Math.max(...filtered.map(c => c.level || 0)) : 0, [filtered, hasCustomLevels]);
    const viewCategories = useMemo(() => {
        if (!filterNb) {
            return Array.from(new Set(flashcardCategories.map(c => c.name))).sort();
        }
        const cats = flashcards.filter(f => f.notebookId === filterNb && f.category).map(f => f.category as string);
        const predefined = flashcardCategories.filter(c => !c.notebookId || c.notebookId === filterNb).map(c => c.name);
        return Array.from(new Set([...cats, ...predefined])).sort();
    }, [flashcards, filterNb, flashcardCategories]);
    const stats = useMemo(() => {
        const now = new Date();
        const due = flashcards.filter(c => !c.nextReview || new Date(c.nextReview) <= now).length;
        return { total: flashcards.length, due, mastered: flashcards.filter(c => (c.streak || 0) >= 5).length };
    }, [flashcards]);

    const studyDeck = useMemo(() => {
        let cards = [...filtered];
        if (shuffled) cards.sort(() => Math.random() - 0.5);
        return cards;
    }, [filtered, shuffled]);

    const handleExport = () => {
        const activeNb = notebooks.find(n => n.id === filterNb);
        const data = {
            deck: {
                name: activeNb?.title || 'Exportação de Flashcards',
                cards: filtered.map(f => ({
                    front: { kanji: f.front, kana: '' },
                    back: { meaning_pt: f.back },
                    category: f.category,
                    tags: f.tags || []
                }))
            }
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `flashcards-${activeNb?.title || 'export'}.json`; a.click();
        URL.revokeObjectURL(url);
    };

    const startEdit = (card: Flashcard) => {
        setEditingCard(card);
        setView('edit');
    };

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100%', width: '100%', background: C.bg, overflowY: 'auto' }}>
            <div style={{ maxWidth: 1200, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', padding: '40px 30px' }}>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {view === 'study' ? (
                        <div key="study" className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <StudySession cards={studyDeck} onExit={() => setView('manage')} />
                        </div>
                    ) : view === 'study-errors' ? (
                        <div key="study-errors" className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <StudySession cards={errorDeck} onExit={() => setView('stats')} />
                        </div>
                    ) : view === 'create' ? (
                        <div key="create" className="animate-scale-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <CreateCardForm onClose={() => { setView(targetLevel ? 'map-editor' : 'manage'); setTargetLevel(undefined); }} initialLevel={targetLevel} notebookId={filterNb} />
                        </div>
                    ) : view === 'map-editor' ? (
                        <div key="map-editor" className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <MapEditorView flashcards={flashcards} notebooks={notebooks} filterNb={filterNb} onClose={() => setView('manage')} onAddCard={(lvl) => { setTargetLevel(lvl); setView('create'); }} />
                        </div>
                    ) : view === 'edit' && editingCard ? (
                        <div key="edit" className="animate-scale-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <EditCardForm card={editingCard} onClose={() => { setView('manage'); setEditingCard(null); }} />
                        </div>
                    ) : view === 'bulk-edit' ? (
                        <div key="bulk-edit" className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <BulkEditForm cards={filtered} onClose={() => setView('manage')} />
                        </div>
                    ) : view === 'bulk' ? (
                        <div key="bulk" className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <BulkCreateForm onClose={() => setView('manage')} notebookId={filterNb} />
                        </div>
                    ) : view === 'categories' ? (
                        <div key="categories" className="animate-slide-in-right" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <ManageCategories onClose={() => setView('manage')} />
                        </div>
                    ) : view === 'audio-library' ? (
                        <div key="audio-library" className="animate-slide-in-right" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <AudioLibraryView onBack={() => setView('manage')} />
                        </div>
                    ) : view === 'stats' ? (
                        <div key="stats" className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column' }}>
                            <StatsDashboard flashcards={flashcards} onClose={() => setView('manage')} onStudyErrors={(cards) => { setErrorDeck(cards); setView('study-errors'); }} />
                        </div>
                    ) : view === 'notebooks' ? (
                        <div key="notebooks" className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
                                <div>
                                    <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: C.text, letterSpacing: '-0.03em' }}>Flashcards</h1>
                                    <p style={{ color: C.faint, fontSize: '0.9rem', marginTop: 4 }}>Escolha um caderno para ver e praticar seus cards</p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ position: 'relative', width: 240 }}>
                                        <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: C.faint }} />
                                        <input
                                            type="text"
                                            placeholder="Buscar caderno..."
                                            onChange={(e) => {
                                                const query = e.target.value.toLowerCase();
                                                const items = document.querySelectorAll('.nb-card');
                                                items.forEach((item: any) => {
                                                    const title = item.getAttribute('data-title').toLowerCase();
                                                    item.style.display = title.includes(query) ? 'flex' : 'none';
                                                });
                                            }}
                                            style={{
                                                width: '100%',
                                                padding: '10px 14px 10px 40px',
                                                borderRadius: 12,
                                                background: C.surface,
                                                border: `1px solid ${C.border}`,
                                                color: C.text,
                                                fontSize: '0.85rem'
                                            }}
                                        />
                                    </div>
                                    <button onClick={() => setShowFlashcards(false)} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                                {notebooks.map(nb => {
                                    const nbCards = flashcards.filter(c => c.notebookId === nb.id);
                                    return (
                                        <motion.div
                                            key={nb.id}
                                            className="nb-card"
                                            data-title={nb.title}
                                            whileHover={{ y: -4, scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => {
                                                setFilterNb(nb.id);
                                                setFilterCat('');
                                                setView('manage');
                                            }}
                                            style={{
                                                background: `linear-gradient(135deg, ${C.surface}, ${C.bg})`,
                                                border: `1px solid ${C.border}`,
                                                borderRadius: 24,
                                                padding: '24px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 16,
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
                                                transition: 'all 0.2s',
                                                position: 'relative',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, background: `linear-gradient(135deg, transparent, ${nb.color || C.primary}08)`, borderRadius: '0 0 0 80px' }} />

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                                <div style={{ width: 48, height: 48, borderRadius: 16, background: `${nb.color || C.primary}15`, color: nb.color || C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                                                    <Book size={24} />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: C.text, margin: 0, letterSpacing: '-0.01em' }}>{nb.title}</h3>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                                        <Layers size={14} color={C.faint} />
                                                        <span style={{ fontSize: '0.75rem', color: C.faint, fontWeight: 700 }}>{nbCards.length} Cards</span>
                                                    </div>
                                                </div>
                                                <div style={{ width: 32, height: 32, borderRadius: '50%', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <ChevronRight size={16} color={C.faint} />
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                                                <div style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: '12px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                                    <span style={{ fontSize: '1rem', fontWeight: 900, color: C.text }}>{nbCards.filter(c => !c.nextReview || new Date(c.nextReview) <= new Date()).length}</span>
                                                    <span style={{ fontSize: '0.6rem', color: C.faint, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Revisar</span>
                                                </div>
                                                <div style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: '12px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                                    <span style={{ fontSize: '1rem', fontWeight: 900, color: '#10B981' }}>{nbCards.filter(c => (c.streak || 0) >= 5).length}</span>
                                                    <span style={{ fontSize: '0.6rem', color: C.faint, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Master</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {notebooks.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '100px 0' }}>
                                    <div style={{ width: 100, height: 100, borderRadius: '50%', background: C.surface, border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                                        <Layers size={40} style={{ opacity: 0.1 }} />
                                    </div>
                                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: C.text }}>Nenhum caderno encontrado</h3>
                                    <p style={{ color: C.faint, marginTop: 8 }}>Crie um caderno na barra lateral para começar.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div key="manage" className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column' }}>
                            <>
                                {/* ─── HEADER ─── */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                        <button
                                            onClick={() => {
                                                setView('notebooks');
                                                setFilterNb('');
                                            }}
                                            style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                        >
                                            <ArrowLeft size={18} />
                                        </button>
                                        <div style={{ width: 44, height: 44, borderRadius: 14, background: C.primaryDim, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><GraduationCap size={22} color={C.primary} /></div>
                                        <div>
                                            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: C.text, lineHeight: 1.2 }}>
                                                {filterNb ? notebooks.find(n => n.id === filterNb)?.title : 'Flashcards'}
                                            </h1>
                                            <p style={{ color: C.faint, fontSize: '0.8rem', marginTop: 2 }}>{filtered.length} cards filtrados • {filtered.filter(c => (c.streak || 0) >= 5).length} dominados</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setShowFlashcards(false)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s' }}>
                                        <X size={16} /> Fechar
                                    </button>
                                </div>

                                {/* ─── STATS CARDS ─── */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                                    {[
                                        { label: 'Total', value: stats.total, icon: <BookOpen size={20} />, color: C.primary },
                                        { label: 'Para Revisar', value: stats.due, icon: <Clock size={20} />, color: '#F59E0B' },
                                        { label: 'Dominados', value: stats.mastered, icon: <Star size={20} />, color: '#34D399' },
                                    ].map((s, i) => (
                                        <div key={i} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: '20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                                            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${s.color}15`, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{s.icon}</div>
                                            <div><div style={{ fontSize: '1.4rem', fontWeight: 800, lineHeight: 1 }}>{s.value}</div><div style={{ fontSize: '0.7rem', color: C.faint, fontWeight: 700, textTransform: 'uppercase', marginTop: 4 }}>{s.label}</div></div>
                                        </div>
                                    ))}
                                </div>

                                {/* ─── PRIMARY ACTIONS ─── */}
                                <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                                    {/* DROPDOWN ACTIONS (STATS & CATS) */}
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <button
                                            onClick={() => setShowExtraActions(!showExtraActions)}
                                            style={{
                                                width: '100%', height: 52, borderRadius: 14, background: C.surface, border: `1px solid ${C.border}`,
                                                color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                                fontSize: '0.9rem', fontWeight: 700, transition: 'all 0.2s'
                                            }}
                                        >
                                            <MoreHorizontal size={20} />
                                            <span>Gerenciar</span>
                                            <ChevronDown size={16} />
                                        </button>

                                        <AnimatePresence>
                                            {showExtraActions && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    style={{
                                                        position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 8,
                                                        background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16,
                                                        boxShadow: '0 10px 30px rgba(0,0,0,0.1)', zIndex: 100, padding: 8,
                                                        display: 'flex', flexDirection: 'column', gap: 4
                                                    }}
                                                >
                                                    <button
                                                        onClick={() => { setView('stats'); setShowExtraActions(false); }}
                                                        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10, border: 'none', background: 'transparent', color: C.text, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600, textAlign: 'left' }}
                                                        className="hover:bg-gray-100"
                                                        onMouseEnter={e => e.currentTarget.style.background = C.hover}
                                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                                    >
                                                        <BarChart2 size={18} color={C.primary} /> Estatísticas
                                                    </button>
                                                    <button
                                                        onClick={() => { setView('categories'); setShowExtraActions(false); }}
                                                        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10, border: 'none', background: 'transparent', color: C.text, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600, textAlign: 'left' }}
                                                        onMouseEnter={e => e.currentTarget.style.background = C.hover}
                                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                                    >
                                                        <Hash size={18} color={C.primary} /> Categorias
                                                    </button>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <button onClick={() => setView('study')} disabled={filtered.length === 0} style={{
                                        flex: 2, height: 52, borderRadius: 14, background: C.primary, color: 'white', border: 'none',
                                        fontSize: '1.1rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                                        transition: 'all 0.2s', opacity: filtered.length === 0 ? 0.5 : 1,
                                        boxShadow: '0 4px 20px rgba(76, 141, 255, 0.3)'
                                    }}>
                                        <Sparkles size={24} /> Estudo Livre ({filtered.length})
                                    </button>
                                </div>

                                {/* ─── SECONDARY TOOLS BAR ─── */}
                                <div style={{
                                    display: 'flex', gap: 6, marginBottom: 20, background: C.surface,
                                    border: `1px solid ${C.border}`, borderRadius: 14, padding: 6
                                }}>
                                    {[
                                        { action: () => setView('create'), icon: <Plus size={18} />, label: 'Novo Card', highlight: true },
                                        { action: () => setView('map-editor'), icon: <MapIcon size={16} />, label: 'Mapa' },
                                        { action: () => setView('bulk-edit'), icon: <Edit3 size={16} />, label: 'Lote', disabled: filtered.length === 0 || !filterCat },
                                        { action: () => setView('bulk'), icon: <Files size={16} />, label: 'Importar' },
                                        { action: () => setView('audio-library'), icon: <Library size={16} />, label: 'Áudios' },
                                    ].map((btn, i) => (
                                        <button
                                            key={i}
                                            onClick={btn.action}
                                            disabled={btn.disabled}
                                            style={{
                                                flex: 1, height: 40, borderRadius: 10,
                                                background: btn.highlight ? `${C.primary}10` : 'transparent',
                                                border: 'none',
                                                color: btn.disabled ? C.faint : (btn.highlight ? C.primary : C.text),
                                                cursor: btn.disabled ? 'default' : 'pointer',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                                fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px',
                                                opacity: btn.disabled ? 0.4 : 1, transition: 'all 0.15s', whiteSpace: 'nowrap'
                                            }}
                                            onMouseEnter={e => { if (!btn.disabled) { e.currentTarget.style.background = btn.highlight ? `${C.primary}20` : C.hover; } }}
                                            onMouseLeave={e => { e.currentTarget.style.background = btn.highlight ? `${C.primary}10` : 'transparent'; stripes: 'none' }}
                                        >
                                            {btn.icon}
                                            <span>{btn.label}</span>
                                        </button>
                                    ))}

                                    {/* BOTÃO ZERAR — COMENTADO / DESATIVADO */}
                                    {/* 
                                    <button
                                        onClick={() => { if (confirm('Tem certeza que deseja zerar o progresso dos flashcards disponíveis neste filtro?')) useAppStore.getState().resetFlashcardsProgress(filtered.map(f => f.id)); }}
                                        disabled={filtered.length === 0}
                                        style={{
                                            flex: 1, height: 40, borderRadius: 10, background: 'transparent', border: 'none',
                                            color: C.danger, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                            fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.3px',
                                            opacity: filtered.length === 0 ? 0.4 : 1, transition: 'all 0.15s', whiteSpace: 'nowrap'
                                        }}
                                    >
                                        <RotateCcw size={16} />
                                        <span>Zerar</span>
                                    </button>
                                    */}
                                </div>

                                {/* ─── FILTERS & VIEW CONTROLS — Unified Bar ─── */}
                                <div style={{
                                    display: 'flex', alignItems: 'center', gap: 0, marginBottom: 20,
                                    background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14,
                                    padding: '6px 8px', flexWrap: 'wrap'
                                }}>
                                    {/* Filtro por categoria */}
                                    <div style={{ flex: '1 1 140px', position: 'relative', minWidth: 0, borderRight: `1px solid ${C.border}` }}>
                                        <CustomSelect
                                            value={filterCat}
                                            onChange={setFilterCat}
                                            options={[
                                                { value: '', label: 'Todas categorias' },
                                                ...viewCategories.map(cat => ({ value: cat, label: cat }))
                                            ]}
                                            icon={<Hash size={13} />}
                                            style={{ border: 'none', background: 'transparent' }}
                                        />
                                    </div>

                                    {/* Campo de Busca */}
                                    <div style={{ flex: '2 1 200px', position: 'relative', minWidth: 0 }}>
                                        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: C.faint, pointerEvents: 'none' }} />
                                        <input
                                            type="text"
                                            placeholder="Buscar na frente ou no verso..."
                                            value={searchTerm}
                                            onChange={e => setSearchTerm(e.target.value)}
                                            style={{
                                                width: '100%', padding: '8px 12px 8px 36px', border: 'none', background: 'transparent',
                                                color: C.text, fontSize: '0.85rem', outline: 'none', fontWeight: 500
                                            }}
                                        />
                                        {searchTerm && (
                                            <button
                                                onClick={() => setSearchTerm('')}
                                                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'transparent', color: C.faint, cursor: 'pointer' }}
                                            >
                                                <X size={14} />
                                            </button>
                                        )}
                                    </div>

                                    {/* Fases / Lotes - DESATIVADO 
                                    <div style={{ width: 1, height: 20, background: C.border, margin: '0 4px', flexShrink: 0 }} />
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 8px', flexShrink: 0 }}>
                                        <span style={{ fontSize: '0.72rem', color: C.faint, fontWeight: 700 }}>Fases:</span>
                                        <select value={studyLimit} onChange={e => { setStudyLimit(e.target.value === 'all' ? 'all' : Number(e.target.value)); setStudyPhase(1); }} style={{ background: 'transparent', color: C.text, border: 'none', fontSize: '0.78rem', outline: 'none', cursor: 'pointer', fontWeight: 600 }}>
                                            <option value="all">Todas</option>
                                            <option value={10}>10 cards</option>
                                            <option value={20}>20 cards</option>
                                            <option value={30}>30 cards</option>
                                            <option value={50}>50 cards</option>
                                        </select>

                                        {hasCustomLevels && (
                                            <div style={{ padding: '2px 7px', background: C.primaryDim, borderRadius: 5, color: C.primary, fontSize: '0.6rem', fontWeight: 900, letterSpacing: '0.3px' }}>
                                                NÍVEIS PERSONALIZADOS ATIVOS
                                            </div>
                                        )}

                                        {((!hasCustomLevels && studyLimit !== 'all' && filtered.length > studyLimit) || (hasCustomLevels)) && (
                                            <>
                                                <div style={{ width: 1, height: 14, background: C.border }} />
                                                <span style={{ fontSize: '0.72rem', color: C.faint, fontWeight: 700 }}>Nº</span>
                                                <select value={studyPhase} onChange={e => setStudyPhase(Number(e.target.value))} style={{ background: 'transparent', color: C.primary, border: 'none', fontSize: '0.78rem', outline: 'none', cursor: 'pointer', fontWeight: 800 }}>
                                                    {Array.from({ length: hasCustomLevels ? maxLevel : Math.ceil(filtered.length / studyLimit) }).map((_, i) => (
                                                        <option key={i} value={i + 1}>{i + 1}</option>
                                                     ))}
                                                </select>
                                            </>
                                        )}
                                    </div>
                                    */}

                                    {/* Layout toggles */}
                                    <div style={{ display: 'flex', background: C.hover, borderRadius: 10, padding: '4px', flexShrink: 0, gap: 4 }}>
                                        <button
                                            onClick={() => updateSettings({ flashcardLayout: 'list' })}
                                            style={{
                                                padding: '8px 16px', borderRadius: 8, border: 'none',
                                                background: layout === 'list' ? C.primary : 'transparent',
                                                color: layout === 'list' ? 'white' : C.faint,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                                transition: 'all 0.2s', fontWeight: 700, fontSize: '0.75rem'
                                            }}
                                        >
                                            <List size={18} />
                                            <span>Lista</span>
                                        </button>
                                        <button
                                            onClick={() => updateSettings({ flashcardLayout: 'grid' })}
                                            style={{
                                                padding: '8px 16px', borderRadius: 8, border: 'none',
                                                background: layout === 'grid' ? C.primary : 'transparent',
                                                color: layout === 'grid' ? 'white' : C.faint,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                                transition: 'all 0.2s', fontWeight: 700, fontSize: '0.75rem'
                                            }}
                                        >
                                            <LayoutGrid size={18} />
                                            <span>Grade</span>
                                        </button>
                                        <button
                                            onClick={() => updateSettings({ flashcardLayout: 'path' })}
                                            style={{
                                                padding: '8px 16px', borderRadius: 8, border: 'none',
                                                background: layout === 'path' ? C.primary : 'transparent',
                                                color: layout === 'path' ? 'white' : C.faint,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                                transition: 'all 0.2s', fontWeight: 700, fontSize: '0.75rem'
                                            }}
                                        >
                                            <MapIcon size={18} />
                                            <span>Mapa</span>
                                        </button>
                                    </div>

                                    {/* Divider */}
                                    <div style={{ width: 1, height: 24, background: C.border, margin: '0 8px', flexShrink: 0 }} />

                                    {/* Shuffle */}
                                    <button onClick={() => setShuffled(!shuffled)} style={{
                                        padding: '8px 16px', borderRadius: 10,
                                        border: `1px solid ${shuffled ? C.primary : 'transparent'}`,
                                        background: shuffled ? `${C.primary}15` : 'transparent',
                                        color: shuffled ? C.primary : C.faint, cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                        transition: 'all 0.2s', flexShrink: 0, fontWeight: 700, fontSize: '0.75rem'
                                    }}>
                                        <Shuffle size={18} />
                                        <span>Aleatório</span>
                                    </button>
                                </div>

                                <div style={{ width: '100%' }}>
                                    {
                                        layout === 'path' && filtered.length > 0 ? (() => {
                                            const assignedCards = filtered.filter(c => (c.level || 0) > 0);
                                            const levels = Array.from(new Set(assignedCards.map(c => c.level || 0))).sort((a, b) => a - b);
                                            if (levels.length === 0) return (
                                                <div style={{ textAlign: 'center', padding: '60px 20px', color: C.faint }}>
                                                    <MapIcon size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
                                                    <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>Nenhum card atribuído ao mapa</div>
                                                    <div style={{ fontSize: '0.85rem' }}>Use o Editor de Mapa para organizar seus flashcards em níveis</div>
                                                </div>
                                            );

                                            // Build phases per level
                                            type PhaseInfo = { levelNum: number, phaseIdx: number, cards: typeof assignedCards, globalIdx: number };
                                            const allPhases: PhaseInfo[] = [];
                                            const levelPhaseMap: Record<number, PhaseInfo[]> = {};
                                            let globalIdx = 0;
                                            levels.forEach(lvl => {
                                                const lvlCards = assignedCards.filter(c => c.level === lvl);
                                                const phaseNums = Array.from(new Set(lvlCards.map(c => c.phase || 1))).sort((a, b) => a - b);
                                                levelPhaseMap[lvl] = [];
                                                phaseNums.forEach((phNum, pIdx) => {
                                                    const ph: PhaseInfo = { levelNum: lvl, phaseIdx: pIdx, cards: lvlCards.filter(c => (c.phase || 1) === phNum), globalIdx };
                                                    allPhases.push(ph);
                                                    levelPhaseMap[lvl].push(ph);
                                                    globalIdx++;
                                                })
                                            });

                                            // Phase is complete when all cards have been reviewed at least 3 times (matches the node ring logic)
                                            const phaseCompleted = allPhases.map(ph => ph.cards.length > 0 && ph.cards.every(c => (c.reviewCount || 0) >= 3));

                                            // Unlock next phase when previous phase is completed fully
                                            const phaseUnlocked = allPhases.map((_, i) => i === 0 || phaseCompleted[i - 1]);

                                            return (
                                                <div style={{ display: 'flex', flexDirection: 'column', width: '100%', alignItems: 'center', paddingBottom: 60 }}>
                                                    {levels.map((lvl, lvlIdx) => {
                                                        const phases = levelPhaseMap[lvl];
                                                        const lvlCards = assignedCards.filter(c => c.level === lvl);
                                                        const lvlMastered = lvlCards.filter(c => (c.reviewCount || 0) >= 3).length;
                                                        const lvlComplete = lvlMastered === lvlCards.length && lvlCards.length > 0;
                                                        const numPhases = phases.length;
                                                        const NODE_SPACING = 100;
                                                        const NODE_SIZE = 56;

                                                        return (
                                                            <div key={lvl} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
                                                                {/* Level Header */}
                                                                <div style={{
                                                                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                                    gap: 8, marginBottom: 20, marginTop: lvlIdx > 0 ? 16 : 0,
                                                                    position: 'relative', zIndex: 2
                                                                }}>
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: 320 }}>
                                                                        <div style={{ height: 1, flex: 1, background: lvlComplete ? '#22C55E' : C.border }} />
                                                                        <div style={{
                                                                            padding: '10px 24px', borderRadius: 16,
                                                                            background: lvlComplete ? 'rgba(34,197,94,0.08)' : C.surface,
                                                                            border: `2px solid ${lvlComplete ? '#22C55E' : C.border}`,
                                                                            fontWeight: 900, fontSize: '0.85rem',
                                                                            color: lvlComplete ? '#22C55E' : C.text,
                                                                            display: 'flex', alignItems: 'center', gap: 10,
                                                                            boxShadow: '0 4px 16px rgba(0,0,0,0.06)'
                                                                        }}>
                                                                            {lvlComplete ? <Check size={16} strokeWidth={3} /> : <GraduationCap size={16} />}
                                                                            NÍVEL {lvl}
                                                                        </div>
                                                                        <div style={{ height: 1, flex: 1, background: lvlComplete ? '#22C55E' : C.border }} />
                                                                    </div>
                                                                    {/* Phase pills — 1 indicator per phase */}
                                                                    <div style={{
                                                                        display: 'flex', alignItems: 'center', gap: 6,
                                                                        background: C.bg, padding: '4px 8px', borderRadius: 8
                                                                    }}>
                                                                        {phases.map((ph, pi) => {
                                                                            const isComplete = phaseCompleted[ph.globalIdx];
                                                                            return (
                                                                                <div key={pi} style={{
                                                                                    width: 20,
                                                                                    height: 8,
                                                                                    borderRadius: 4,
                                                                                    background: isComplete ? '#22C55E' : C.border,
                                                                                    transition: 'background 0.4s',
                                                                                    boxShadow: isComplete ? `0 0 6px rgba(34,197,94,0.4)` : 'none',
                                                                                }} title={`Fase ${pi + 1} — ${isComplete ? 'Concluída' : 'Pendente'}`} />
                                                                            );
                                                                        })}
                                                                        <span style={{ fontSize: '0.6rem', fontWeight: 800, color: C.faint, marginLeft: 2 }}>
                                                                            {phases.filter(ph => phaseCompleted[ph.globalIdx]).length}/{phases.length}
                                                                        </span>
                                                                    </div>
                                                                </div>

                                                                {/* Single Node for the entire Level with path connection */}
                                                                <div style={{ position: 'relative', width: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20 }}>
                                                                    {/* The Single Level Node */}
                                                                    {(() => {
                                                                        const isLevelUnlocked = lvlIdx === 0 || phases.length === 0 || phaseUnlocked[phases[0].globalIdx];
                                                                        const firstIncompletePhaseIdx = phases.findIndex(ph => !phaseCompleted[ph.globalIdx]);
                                                                        const activePhaseIdx = firstIncompletePhaseIdx === -1 ? phases.length - 1 : firstIncompletePhaseIdx;
                                                                        const activePhaseObj = phases[activePhaseIdx];

                                                                        const targetPhaseGlobalIdx = activePhaseObj ? activePhaseObj.globalIdx : 0;
                                                                        const isCurrentLevel = studyPhase >= (phases[0]?.globalIdx || 0) + 1 && studyPhase <= (phases[phases.length - 1]?.globalIdx || -1) + 1;

                                                                        const amplitude = 60;
                                                                        const offsetX = Math.sin(lvlIdx * 1.5) * amplitude;
                                                                        const thisX = 140 + offsetX;

                                                                        // Calculate pPct based on reviewCount (independent of errs)
                                                                        let pPct = 0;
                                                                        if (activePhaseObj && !lvlComplete) {
                                                                            const totalPoints = activePhaseObj.cards.length * 3;
                                                                            const currentPoints = activePhaseObj.cards.reduce((acc, c) => acc + Math.min(c.reviewCount || 0, 3), 0);
                                                                            pPct = totalPoints > 0 ? currentPoints / totalPoints : 0;
                                                                            if (pPct > 1) pPct = 1;
                                                                        }

                                                                        const phaseColors = [
                                                                            { bg: C.primary, border: '#2563EB', text: '#fff' },
                                                                            { bg: '#FBBF24', border: '#F59E0B', text: '#92400E' },
                                                                            { bg: '#F97316', border: '#EA580C', text: '#fff' },
                                                                            { bg: '#EC4899', border: '#DB2777', text: '#fff' },
                                                                            { bg: '#8B5CF6', border: '#7C3AED', text: '#fff' },
                                                                            { bg: '#14B8A6', border: '#0D9488', text: '#fff' },
                                                                        ];

                                                                        let bgColor: string = C.surface; let borderColor: string = C.border; let iconColor: string = C.faint;
                                                                        if (lvlComplete) {
                                                                            bgColor = '#22C55E'; borderColor = '#16A34A'; iconColor = '#fff';
                                                                        } else if (!isLevelUnlocked) {
                                                                            bgColor = C.hover; borderColor = C.border; iconColor = C.faint;
                                                                        } else {
                                                                            const cTheme = phaseColors[activePhaseIdx % phaseColors.length];
                                                                            bgColor = cTheme.bg; borderColor = cTheme.border; iconColor = cTheme.text;
                                                                        }

                                                                        const r = NODE_SIZE / 2 + 5;
                                                                        const circ = 2 * Math.PI * r;

                                                                        return (
                                                                            <>
                                                                                {/* Curve 1: Header X -> Node X */}
                                                                                <svg style={{ position: 'absolute', top: -20, left: 0, width: 280, height: 20 + NODE_SIZE / 2, overflow: 'visible', zIndex: -1, pointerEvents: 'none' }}>
                                                                                    <path d={`M 140 0 C 140 10, ${thisX} 10, ${thisX} ${20 + NODE_SIZE / 2}`} fill="none" stroke={C.border} strokeWidth="14" strokeLinecap="round" />
                                                                                    {isLevelUnlocked && (
                                                                                        <path d={`M 140 0 C 140 10, ${thisX} 10, ${thisX} ${20 + NODE_SIZE / 2}`} fill="none" stroke="#22C55E" strokeWidth="14" strokeLinecap="round" />
                                                                                    )}
                                                                                </svg>

                                                                                {/* Curve 2: Node X -> Header X+1 */}
                                                                                {lvlIdx < levels.length - 1 && (
                                                                                    <svg style={{ position: 'absolute', top: NODE_SIZE / 2, left: 0, width: 280, height: 80, overflow: 'visible', zIndex: -1, pointerEvents: 'none' }}>
                                                                                        <path d={`M ${thisX} 0 C ${thisX} 40, 140 40, 140 80`} fill="none" stroke={C.border} strokeWidth="14" strokeLinecap="round" />
                                                                                        {lvlComplete && (
                                                                                            <path d={`M ${thisX} 0 C ${thisX} 40, 140 40, 140 80`} fill="none" stroke="#22C55E" strokeWidth="14" strokeLinecap="round" />
                                                                                        )}
                                                                                    </svg>
                                                                                )}

                                                                                <div
                                                                                    style={{
                                                                                        width: NODE_SIZE, height: NODE_SIZE,
                                                                                        transform: `translateX(${offsetX}px)`,
                                                                                        zIndex: 1, position: 'relative',
                                                                                        cursor: !isLevelUnlocked ? 'not-allowed' : 'pointer',
                                                                                        opacity: !isLevelUnlocked ? 0.5 : 1,
                                                                                        transition: 'opacity 0.2s'
                                                                                    }}
                                                                                    onClick={() => {
                                                                                        if (!isLevelUnlocked) return;
                                                                                        setStudyPhase(targetPhaseGlobalIdx + 1);
                                                                                        if (isCurrentLevel) setView('study');
                                                                                    }}
                                                                                >
                                                                                    <motion.div
                                                                                        whileHover={!isLevelUnlocked ? {} : { scale: 1.1 }}
                                                                                        whileTap={!isLevelUnlocked ? {} : { scale: 0.95 }}
                                                                                        style={{
                                                                                            width: NODE_SIZE, height: NODE_SIZE, borderRadius: '50%',
                                                                                            background: bgColor,
                                                                                            border: `5px solid ${borderColor}`,
                                                                                            boxShadow: lvlComplete
                                                                                                ? '0 6px 20px rgba(34,197,94,0.4)'
                                                                                                : isLevelUnlocked ? `0 6px 20px ${borderColor}80`
                                                                                                    : '0 4px 12px rgba(0,0,0,0.08)',
                                                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                                            transition: 'all 0.4s'
                                                                                        }}
                                                                                    >
                                                                                        {lvlComplete
                                                                                            ? <Check color="#fff" size={28} strokeWidth={3} />
                                                                                            : !isLevelUnlocked
                                                                                                ? <Lock color={iconColor} size={22} />
                                                                                                : <span style={{ fontWeight: 900, color: iconColor, fontSize: '1.4rem' }}>{lvl}</span>}
                                                                                    </motion.div>

                                                                                    {/* Outer circle progress for current active phase */}
                                                                                    {!lvlComplete && isLevelUnlocked && pPct > 0 && (
                                                                                        <svg style={{ position: 'absolute', top: -10, left: -10, width: NODE_SIZE + 20, height: NODE_SIZE + 20, zIndex: 3, pointerEvents: 'none', transform: 'rotate(-90deg)' }}>
                                                                                            <circle cx={(NODE_SIZE + 20) / 2} cy={(NODE_SIZE + 20) / 2} r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="6" />
                                                                                            <circle cx={(NODE_SIZE + 20) / 2} cy={(NODE_SIZE + 20) / 2} r={r} fill="none" stroke={borderColor} strokeWidth="6"
                                                                                                strokeDasharray={`${pPct * circ} ${circ}`}
                                                                                                strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.5s ease-out' }} />
                                                                                        </svg>
                                                                                    )}

                                                                                    {/* Tooltip replacing phase info with Level info */}
                                                                                    {isLevelUnlocked && !lvlComplete && activePhaseObj && (
                                                                                        <motion.div
                                                                                            initial={{ opacity: 0, x: -8, y: '-50%' }} animate={{ opacity: 1, x: 0, y: '-50%' }}
                                                                                            style={{
                                                                                                position: 'absolute', top: '50%', left: NODE_SIZE + 16,
                                                                                                background: C.surface, border: `1px solid ${C.border}`,
                                                                                                padding: '6px 14px', borderRadius: 12, fontSize: '0.8rem', fontWeight: 800,
                                                                                                color: C.text, boxShadow: '0 6px 20px rgba(0,0,0,0.1)', whiteSpace: 'nowrap',
                                                                                                display: 'flex', alignItems: 'center', gap: 8
                                                                                            }}>
                                                                                            Fase {activePhaseIdx + 1}/{phases.length}
                                                                                            <span style={{ padding: '2px 8px', background: C.primaryDim, borderRadius: 8, color: C.primary, fontSize: '0.7rem' }}>{Math.round(pPct * 100)}% concluído</span>
                                                                                        </motion.div>
                                                                                    )}
                                                                                </div>
                                                                            </>
                                                                        );
                                                                    })()}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        })() : layout === 'list' ? (


                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                                {filtered.map(card => (
                                                    <div key={card.id} style={{ padding: '20px 24px', borderRadius: 16, background: C.surface, border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'transform 0.2s', cursor: 'default' }}>
                                                        <div style={{ flex: 1 }}>
                                                            <div style={{ fontWeight: 600, fontSize: '1.05rem', color: C.text }}>{card.front}</div>
                                                            <div style={{ fontSize: '0.85rem', color: C.muted, marginTop: 4 }}>{card.back}</div>
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                                    {card.frontAudio && (
                                                                        <button
                                                                            onClick={(e) => { e.stopPropagation(); const a = new Audio(card.frontAudio); a.volume = settings.flashcardsVolume ?? 0.6; a.play(); }}
                                                                            style={{ width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.primary, background: C.primaryDim, border: 'none', cursor: 'pointer' }}
                                                                            title="Som da Frente"
                                                                        >
                                                                            <Volume2 size={14} />
                                                                        </button>
                                                                    )}
                                                                    {card.backAudio && (
                                                                        <button
                                                                            onClick={(e) => { e.stopPropagation(); const a = new Audio(card.backAudio); a.volume = settings.flashcardsVolume ?? 0.6; a.play(); }}
                                                                            style={{ width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.primary, background: C.primaryDim, border: 'none', cursor: 'pointer' }}
                                                                            title="Som do Verso"
                                                                        >
                                                                            <Volume1 size={14} />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                                {card.streak >= 3 && <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#F59E0B' }}><Flame size={16} fill="#F59E0B" /><span style={{ fontSize: '0.8rem', fontWeight: 800 }}>{card.streak}</span></div>}
                                                                {card.category && <span style={{ fontSize: '0.75rem', color: C.primary, background: C.primaryDim, padding: '4px 10px', borderRadius: 8, fontWeight: 700 }}>{card.category}</span>}
                                                            </div>
                                                            <div style={{ display: 'flex', alignItems: 'center', borderLeft: `1px solid ${C.border}`, marginLeft: 8, paddingLeft: 12, gap: 4 }}>
                                                                <button
                                                                    onClick={() => startEdit(card)}
                                                                    style={{ width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.primary, background: 'transparent', border: 'none', cursor: 'pointer', opacity: 0.6, transition: 'opacity 0.2s' }}
                                                                    onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                                                                    onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
                                                                    title="Editar"
                                                                >
                                                                    <Edit3 size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => confirm('Excluir este flashcard?') && useAppStore.getState().deleteFlashcard(card.id)}
                                                                    style={{ width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.danger, background: 'transparent', border: 'none', cursor: 'pointer', opacity: 0.6, transition: 'opacity 0.2s' }}
                                                                    onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                                                                    onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
                                                                    title="Excluir"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                                                {filtered.map(card => (
                                                    <div key={card.id} className="group" style={{
                                                        padding: '24px', borderRadius: 20, background: C.surface, border: `1px solid ${C.border}`,
                                                        display: 'flex', flexDirection: 'column', gap: 16, transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                                        position: 'relative', overflow: 'hidden'
                                                    }}>
                                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', minHeight: '100px' }}>
                                                            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: C.text, lineHeight: 1.4 }}>{card.front}</div>
                                                            <div style={{ fontSize: '0.85rem', color: C.primary, marginTop: 12, opacity: 0, transition: 'opacity 0.2s' }} className="group-hover:opacity-100">
                                                                {card.back}
                                                            </div>
                                                        </div>

                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${C.border}`, paddingTop: 12 }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                                {card.category ? (
                                                                    <span style={{ fontSize: '10px', textTransform: 'uppercase', color: C.primary, fontWeight: 900, letterSpacing: '0.5px' }}>{card.category}</span>
                                                                ) : (
                                                                    <span style={{ color: C.faint, fontSize: '10px' }}>Geral</span>
                                                                )}
                                                            </div>
                                                            <div style={{ display: 'flex', gap: 4 }}>
                                                                {card.frontAudio && (
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); const a = new Audio(card.frontAudio); a.volume = settings.flashcardsVolume ?? 0.6; a.play(); }}
                                                                        style={{ padding: '6px', borderRadius: 8, border: 'none', background: 'transparent', color: C.primary, cursor: 'pointer' }}
                                                                        title="Som da Frente"
                                                                    >
                                                                        <Volume2 size={14} />
                                                                    </button>
                                                                )}
                                                                {card.backAudio && (
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); const a = new Audio(card.backAudio); a.volume = settings.flashcardsVolume ?? 0.6; a.play(); }}
                                                                        style={{ padding: '6px', borderRadius: 8, border: 'none', background: 'transparent', color: C.primary, cursor: 'pointer' }}
                                                                        title="Som do Verso"
                                                                    >
                                                                        <Volume1 size={14} />
                                                                    </button>
                                                                )}
                                                                <button onClick={() => startEdit(card)} style={{ padding: '6px', borderRadius: 8, border: 'none', background: 'transparent', color: C.primary, cursor: 'pointer' }}><Edit3 size={14} /></button>
                                                                <button onClick={() => confirm('Excluir este flashcard?') && useAppStore.getState().deleteFlashcard(card.id)} style={{ padding: '6px', borderRadius: 8, border: 'none', background: 'transparent', color: C.danger, cursor: 'pointer' }}><Trash2 size={14} /></button>
                                                            </div>
                                                        </div>

                                                        {card.streak >= 3 && (
                                                            <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: 4, color: '#F59E0B', background: 'rgba(245, 158, 11, 0.1)', padding: '4px 8px', borderRadius: 20 }}>
                                                                <Flame size={12} fill="#F59E0B" />
                                                                <span style={{ fontSize: '10px', fontWeight: 900 }}>{card.streak}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                    {filtered.length === 0 && (
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.faint, opacity: 0.8, paddingTop: 60 }}>
                                            <div style={{ width: 120, height: 120, borderRadius: '50%', background: C.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, border: `1px solid ${C.border}` }}>
                                                <BookOpen size={48} style={{ opacity: 0.2 }} />
                                            </div>
                                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: C.text, marginBottom: 8 }}>Nenhum card por aqui</h3>
                                            <p style={{ textAlign: 'center', maxWidth: 300, lineHeight: 1.6 }}>Use o botão "+" acima para criar seu primeiro flashcard ou ajuste os filtros.</p>
                                        </div>
                                    )}
                                </div>
                            </>
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
}
