import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import {
    ArrowLeft, Sparkles, Shuffle, BookOpen, Brain, Target, Award, Star,
    Zap, TrendingUp, Flame, Filter, Check, X, RotateCcw, Volume2,
    GraduationCap, Layers, Play, ChevronRight, Map as MapIcon, Lock, Hash, ChevronDown
} from 'lucide-react';
import type { Flashcard } from '@/types';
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
                    border: 'none',
                    background: 'transparent',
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

// ─── Fisher-Yates shuffle (pure utility) ───
function shuffleArray<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

// ======================== STUDY SESSION (Duolingo-Style Game) ========================
function GameStudySession({ cards, onExit }: { cards: Flashcard[]; onExit: () => void }) {
    const { reviewFlashcard, settings } = useAppStore();
    const [deck, setDeck] = useState<Flashcard[]>([]);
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
    const [lives, setLives] = useState(3);

    const correctAudioObj = useMemo(() => new Audio(correctSoundMp3), []);
    const wrongAudioObj = useMemo(() => new Audio(wrongSoundMp3), []);

    const confettiPieces = useMemo(() => {
        const COLORS = ['#34D399', '#FBBF24', '#60A5FA', '#F472B6', '#A78BFA', '#fbceb1'];
        return Array.from({ length: 40 }, (_, i) => ({
            xStart: Math.random() * 100, xDrift: Math.random() * 10 - 5,
            delay: Math.random() * 0.5, duration: 2 + Math.random() * 2,
            w: 10 + Math.random() * 10, h: 10 + Math.random() * 10,
            color: COLORS[i % COLORS.length], round: i % 2 === 0,
        }));
    }, []);

    useEffect(() => {
        setDeck(shuffleArray([...cards]));
        setCurrentIdx(0); setIsFlipped(false); setAnswered(false);
        setLastAnswer(null); setIsComplete(false); setLives(3);
        setSessionStats({ total: 0, correct: 0, wrong: 0 });
        setMcOptions([]); setSelectedMc(null); setShowCeleb(false);
    }, []);

    const currentCard = deck[currentIdx];

    const cardDisplay = useMemo(() => {
        const empty = { question: '', answer: '', qImage: '', aImage: '', qAudio: undefined as string | undefined, aAudio: undefined as string | undefined, isCloze: false, clozeQuestion: '' as string | React.ReactNode, clozeAnswer: '' as string | React.ReactNode };
        if (!currentCard) return empty;
        const isReverse = studyMode === 'reverse';
        const rawQ = isReverse ? currentCard.back : currentCard.front;
        const rawA = isReverse ? currentCard.front : currentCard.back;
        const qImg = isReverse ? currentCard.backImage : currentCard.frontImage;
        const aImg = isReverse ? currentCard.frontImage : currentCard.backImage;
        const qAud = isReverse ? currentCard.backAudio : currentCard.frontAudio;
        const aAud = isReverse ? currentCard.frontAudio : currentCard.backAudio;
        const base = { qImage: qImg, aImage: aImg, qAudio: qAud, aAudio: aAud };
        const hasCloze = /\{\{.+?\}\}/.test(rawQ);
        if (hasCloze) {
            const clozeGlobal = /\{\{(.+?)\}\}/g;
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
                ...base, isCloze: true,
                question: rawQ.replace(clozeGlobal, '[...]'),
                answer: rawA || rawQ.replace(/\{\{(.+?)\}\}/g, '$1'),
                clozeQuestion: parseCloze(rawQ, (_text, key) => <span key={key} style={{ display: 'inline-block', padding: '2px 16px', background: 'rgba(76,141,255,0.15)', borderRadius: 8, color: C.primary, fontWeight: 800, borderBottom: `2px dashed var(--primary)`, minWidth: 60, textAlign: 'center' }}>...</span>),
                clozeAnswer: parseCloze(rawQ, (text, key) => <span key={key} style={{ display: 'inline-block', padding: '2px 12px', background: 'rgba(52,211,153,0.2)', borderRadius: 8, color: '#34D399', fontWeight: 800, border: '1px solid rgba(52,211,153,0.4)' }}>{text}</span>),
            };
        }
        return { ...base, question: rawQ, answer: rawA, isCloze: false, clozeQuestion: rawQ, clozeAnswer: rawA };
    }, [currentCard, studyMode]);

    const { question, answer, qImage, aImage, qAudio, aAudio, isCloze, clozeQuestion, clozeAnswer } = cardDisplay;

    const isRepeat = useMemo(() => {
        if (!currentCard || currentIdx === 0) return false;
        return deck.slice(0, currentIdx).some(c => c.id === currentCard.id);
    }, [currentCard, currentIdx, deck]);

    useEffect(() => {
        if (currentCard) {
            const correctAnswer = studyMode === 'reverse' ? currentCard.front : currentCard.back;
            const wrongOptions = currentCard.wrongOptions && currentCard.wrongOptions.length > 0 ? currentCard.wrongOptions : [];
            if (wrongOptions.length === 0) { setMcOptions([]); setSelectedMc(null); return; }
            setMcOptions(shuffleArray([correctAnswer, ...wrongOptions]));
        } else { setMcOptions([]); }
        setSelectedMc(null);
    }, [currentIdx, currentCard, studyMode]);

    const handleFlip = () => { if (!answered) setIsFlipped(!isFlipped); };

    const handleAnswer = (isCorrect: boolean, selectedValue?: string) => {
        if (!currentCard) return;
        if (selectedValue) { setSelectedMc(selectedValue); setIsFlipped(true); }
        if (isCorrect) {
            setShowCeleb(true); setTimeout(() => setShowCeleb(false), 1500);
            correctAudioObj.volume = settings.flashcardsVolume ?? 0.6;
            correctAudioObj.currentTime = 0;
            correctAudioObj.play().catch(() => { });
        } else {
            wrongAudioObj.volume = settings.flashcardsVolume ?? 0.6;
            wrongAudioObj.currentTime = 0;
            wrongAudioObj.play().catch(() => { });

            // Só perde vida se for a primeira vez que erra este card (não é repetição)
            if (!isRepeat) {
                const newLives = lives - 1;
                setLives(newLives);
                if (newLives <= 0) { setTimeout(() => setIsComplete(true), 800); }
            }

            // Adiciona o card ao final do deck para repetir depois
            setDeck(prev => [...prev, currentCard]);
        }
        reviewFlashcard(currentCard.id, isCorrect ? 2 : 0);
        setSessionStats(prev => ({ total: prev.total + 1, correct: prev.correct + (isCorrect ? 1 : 0), wrong: prev.wrong + (isCorrect ? 0 : 1) }));
        setAnswered(true); setLastAnswer(isCorrect ? 'correct' : 'wrong');

        if (lives - (isCorrect ? 0 : 1) <= 0) return;

        setTimeout(() => {
            if (currentIdx < deck.length - 1 || (!isCorrect)) {
                // Se errou, o deck aumentou, então currentIdx < deck.length - 1 será verdadeiro após o estado atualizar
                // Mas aqui ainda estamos no escopo antigo do deck. 
                // Felizmente, o check será feito no próximo intervalo ou o deck.length já terá o valor novo se o setDeck for síncrono o suficiente (não é).
                // O check real 'currentIdx < deck.length - 1' vai funcionar pois o deck mudou.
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
        const audioData = isFlipped ? aAudio : qAudio;
        if (audioData) { const audio = new Audio(audioData); audio.volume = settings.flashcardsVolume ?? 0.6; audio.play().catch(() => { }); }
    };

    const progressPercent = deck.length > 0 ? ((currentIdx + (answered ? 1 : 0)) / deck.length) * 100 : 0;

    if (isComplete) {
        const accuracy = sessionStats.total > 0 ? Math.round((sessionStats.correct / sessionStats.total) * 100) : 0;
        const gameOver = lives <= 0;
        return (
            <div style={{ padding: '40px 0', textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ width: 100, height: 100, borderRadius: '50%', margin: '0 auto 24px', background: gameOver ? 'linear-gradient(135deg, #EF4444, #B91C1C)' : accuracy >= 70 ? 'linear-gradient(135deg, #34D399, #059669)' : 'linear-gradient(135deg, #F59E0B, #D97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: gameOver ? '0 8px 32px rgba(239,68,68,0.3)' : '0 8px 32px rgba(52,211,153,0.3)' }}>
                    {gameOver ? <X size={48} color="white" /> : <Award size={48} color="white" />}
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: 700, color: C.text, marginBottom: 8 }}>
                    {gameOver ? 'Fim de Jogo! 💔' : accuracy >= 80 ? 'Excelente! 🎉' : accuracy >= 50 ? 'Bom trabalho! 💪' : 'Continue praticando! 📚'}
                </h2>
                <p style={{ fontSize: '1.1rem', color: C.muted, marginBottom: 40 }}>{gameOver ? `Você perdeu todas as vidas após ${sessionStats.total} cards` : `Você revisou ${sessionStats.total} cards`}</p>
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
                    <button onClick={() => { setDeck(shuffleArray([...cards])); setCurrentIdx(0); setIsComplete(false); setLives(3); setSessionStats({ total: 0, correct: 0, wrong: 0 }); }} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 28px', borderRadius: 12, border: `1px solid ${C.border}`, background: C.surface, color: C.text, cursor: 'pointer', fontSize: '1rem', fontWeight: 600 }}>
                        <RotateCcw size={18} /> Jogar Novamente
                    </button>
                    <button onClick={onExit} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 28px', borderRadius: 12, border: 'none', background: C.primary, color: 'white', cursor: 'pointer', fontSize: '1rem', fontWeight: 600 }}>Concluir</button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', position: 'relative' }}>
            <AnimatePresence>
                {showCeleb && !settings.disableFlashcardsCeleb && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 0.2, 0, 0.2, 0, 0.2, 0] }} transition={{ duration: 1.5, times: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1], ease: "easeInOut" }} style={{ position: 'fixed', inset: 0, background: '#34D399', zIndex: 0, pointerEvents: 'none' }} />
                )}
            </AnimatePresence>

            {/* Top bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 20, position: 'relative', zIndex: 1 }}>
                <button onClick={onExit} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={20} /></button>
                <div style={{ display: 'flex', gap: 4 }}>
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: i < lives ? 'rgba(239,68,68,0.15)' : C.surface, border: `2px solid ${i < lives ? '#EF4444' : C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s ease' }}>
                            <span style={{ fontSize: '0.75rem', filter: i < lives ? 'none' : 'grayscale(1) opacity(0.3)' }}>❤️</span>
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', background: C.surface, borderRadius: 10, padding: 4, border: `1px solid ${C.border}` }}>
                    <button onClick={() => setStudyMode('normal')} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: studyMode === 'normal' ? C.primaryDim : 'transparent', color: studyMode === 'normal' ? C.primary : C.muted, fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>Normal</button>
                    <button onClick={() => setStudyMode('reverse')} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: studyMode === 'reverse' ? C.primaryDim : 'transparent', color: studyMode === 'reverse' ? C.primary : C.muted, fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>Reverso</button>
                </div>
                <div style={{ flex: 1, height: 8, borderRadius: 4, background: C.surface, overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 4, background: C.primary, width: `${progressPercent}%`, transition: 'width 0.4s ease' }} />
                </div>
                <span style={{ fontSize: '0.9rem', color: C.faint, fontWeight: 700, minWidth: 60, textAlign: 'right' }}>{currentIdx + 1} / {deck.length}</span>
            </div>

            {/* Celebration */}
            <div style={{ position: 'relative', height: 0, width: '100%', zIndex: 100 }}>
                <AnimatePresence>
                    {showCeleb && !settings.disableFlashcardsCeleb && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }}
                            style={{ position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
                            <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.2, 1] }} transition={{ duration: 0.5, ease: "backOut" }}
                                style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)', padding: '12px 32px', borderRadius: '24px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 12px 40px rgba(0,0,0,0.15)' }}>
                                <span style={{ fontSize: '1.5rem' }}>✨</span>
                                <span style={{ fontSize: '1.4rem', fontWeight: 900, background: 'linear-gradient(90deg, #10B981, #34D399, #10B981)', backgroundSize: '200% auto', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '4px' }}>PERFEITO!</span>
                                <span style={{ fontSize: '1.5rem' }}>✨</span>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Confetti */}
            <AnimatePresence>
                {showCeleb && !settings.disableFlashcardsCeleb && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 99, pointerEvents: 'none' }}>
                        {confettiPieces.map((piece, i) => (
                            <motion.div key={i}
                                initial={{ y: '110vh', x: `${piece.xStart}vw`, opacity: 1, scale: 0, rotate: 0 }}
                                animate={{ y: '-10vh', x: `${piece.xStart + piece.xDrift}vw`, opacity: [1, 1, 0.5, 0], scale: [0, 1, 1.2, 0.8], rotate: 720 }}
                                transition={{ duration: piece.duration, delay: piece.delay, ease: "easeOut" }}
                                style={{ position: 'absolute', width: piece.w, height: piece.h, borderRadius: piece.round ? '50%' : '2px', backgroundColor: piece.color, boxShadow: `0 0 15px ${piece.color}60` }}
                            />
                        ))}
                    </div>
                )}
            </AnimatePresence>

            {/* Card */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                <div style={{ minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, width: '100%', maxWidth: 640 }}>
                    {qImage && !isFlipped && <p style={{ fontSize: '1.5rem', fontWeight: 800, color: C.text, textAlign: 'center', lineHeight: 1.4 }}>{question}</p>}
                    {aImage && isFlipped && <p style={{ fontSize: '1.5rem', fontWeight: 800, color: C.text, textAlign: 'center', lineHeight: 1.4 }}>{answer}</p>}
                </div>
                <div onClick={handleFlip} style={{ perspective: '1200px', width: '100%', maxWidth: 640, height: 400, cursor: 'pointer', marginBottom: 40, opacity: exitAnim ? 0 : 1, transform: exitAnim ? 'translateX(-30px)' : 'translateX(0)', transition: 'all 0.3s ease' }}>
                    <div style={{ position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                        <div style={{ position: 'absolute', inset: 0, borderRadius: 24, padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden', background: `linear-gradient(145deg, ${C.surface}, ${C.hover})`, border: `1px solid ${C.border}`, boxShadow: '0 20px 50px rgba(0,0,0,0.15)', overflow: 'hidden' }}>
                            {qImage && (<><img src={qImage} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)' }} /><div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)' }} /></>)}
                            <div style={{ position: 'absolute', top: 20, left: 24, fontSize: '0.75rem', color: qImage ? 'white' : C.faint, textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, zIndex: 2 }}>
                                <BookOpen size={14} /> {studyMode === 'reverse' ? 'Resposta' : 'Pergunta'}
                                {isCloze && <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 6, background: 'rgba(76,141,255,0.15)', color: C.primary, fontSize: '0.6rem', fontWeight: 900 }}>CLOZE</span>}
                                {isRepeat && <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 6, background: 'rgba(245,158,11,0.15)', color: '#F59E0B', fontSize: '0.6rem', fontWeight: 900 }}>REFORÇO</span>}
                            </div>
                            {qAudio && (<button onClick={handleSpeak} style={{ position: 'absolute', top: 16, right: 20, width: 36, height: 36, borderRadius: 10, border: `1px solid ${qImage ? 'rgba(255,255,255,0.2)' : C.border}`, background: qImage ? 'rgba(0,0,0,0.3)' : C.surface, color: qImage ? 'white' : C.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}><Volume2 size={18} /></button>)}
                            {!qImage && <p style={{ fontSize: '1.75rem', fontWeight: 700, color: C.text, textAlign: 'center', lineHeight: 1.5, zIndex: 2 }}>{isCloze ? clozeQuestion : question}</p>}
                            <div style={{ position: 'absolute', bottom: 24, color: qImage ? 'white' : C.faint, fontSize: '0.85rem', zIndex: 2, opacity: 0.8 }}>{isCloze ? 'Preencha as lacunas mentalmente' : 'Clique para revelar'}</div>
                        </div>
                        <div style={{ position: 'absolute', inset: 0, borderRadius: 24, padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: `linear-gradient(145deg, ${C.primaryDim}, ${C.surface})`, border: `1px solid ${C.primary}`, boxShadow: '0 20px 50px rgba(0,0,0,0.15)', overflow: 'hidden' }}>
                            {aImage && (<><img src={aImage} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)' }} /><div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)' }} /></>)}
                            <div style={{ position: 'absolute', top: 20, left: 24, fontSize: '0.75rem', color: aImage ? 'white' : C.primary, textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, zIndex: 2 }}>
                                <Sparkles size={14} /> {studyMode === 'reverse' ? 'Pergunta' : 'Resposta'}
                                {isRepeat && <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 6, background: 'rgba(245,158,11,0.15)', color: '#F59E0B', fontSize: '0.6rem', fontWeight: 900 }}>REFORÇO</span>}
                            </div>
                            {aAudio && (<button onClick={handleSpeak} style={{ position: 'absolute', top: 16, right: 20, width: 36, height: 36, borderRadius: 10, border: `1px solid ${aImage ? 'rgba(255,255,255,0.2)' : C.primaryDim}`, background: aImage ? 'rgba(0,0,0,0.3)' : C.bg, color: aImage ? 'white' : C.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}><Volume2 size={18} /></button>)}
                            {!aImage && <p style={{ fontSize: '1.75rem', fontWeight: 700, color: C.text, textAlign: 'center', lineHeight: 1.5, zIndex: 2 }}>{isCloze ? clozeAnswer : answer}</p>}
                        </div>
                    </div>
                </div>

                {/* MC Options / Self-grade buttons */}
                <div style={{ width: '100%', maxWidth: 640 }}>
                    {mcOptions.length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            {mcOptions.map((opt, i) => {
                                const isCorrect = opt === (studyMode === 'reverse' ? currentCard?.front : currentCard?.back);
                                const isSelected = selectedMc === opt;
                                let statusStyles: { background: string; border: string; color: string } = { background: C.surface, border: C.border, color: C.text };
                                if (answered) {
                                    if (isCorrect) statusStyles = { background: 'rgba(52,211,153,0.15)', border: '#34D399', color: '#34D399' };
                                    else if (isSelected) statusStyles = { background: 'rgba(239,68,68,0.15)', border: '#EF4444', color: '#EF4444' };
                                }
                                return (<button key={i} disabled={answered} onClick={() => handleAnswer(isCorrect, opt)} style={{ padding: '24px 16px', borderRadius: 16, border: `1px solid ${statusStyles.border}`, background: statusStyles.background, color: statusStyles.color, fontSize: '1.1rem', fontWeight: 600, cursor: answered ? 'default' : 'pointer', transition: 'all 0.2s' }}>{opt}</button>);
                            })}
                        </div>
                    ) : isFlipped && !answered ? (
                        <div style={{ display: 'flex', gap: 20 }}>
                            <button onClick={() => handleAnswer(false)} style={{ flex: 1, padding: '20px', borderRadius: 16, background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid #EF4444', fontSize: '1.25rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}><X size={24} /> Errei</button>
                            <button onClick={() => handleAnswer(true)} style={{ flex: 1, padding: '20px', borderRadius: 16, background: 'rgba(52,211,153,0.1)', color: '#34D399', border: '1px solid #34D399', fontSize: '1.25rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}><Check size={24} /> Acertei</button>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}


// ======================== STUDY GAME VIEW (Main Page with Map) ========================
export function StudyGameView() {
    const { setShowStudyGame, flashcards, notebooks, flashcardCategories, settings } = useAppStore();

    const [view, setView] = useState<'map' | 'study'>('map');
    const [filterNb, setFilterNb] = useState('');
    const [filterCat, setFilterCat] = useState('');
    const [studyPhase, setStudyPhase] = useState<number>(1);
    const [studyCards, setStudyCards] = useState<Flashcard[]>([]);

    // Filtered cards based on selection
    const filtered = useMemo(() =>
        flashcards.filter(c => (!filterNb || c.notebookId === filterNb) && (!filterCat || c.category === filterCat)),
        [flashcards, filterNb, filterCat]);

    const hasCustomLevels = useMemo(() => filtered.some(c => (c.level || 0) > 0), [filtered]);
    const maxLevel = useMemo(() => hasCustomLevels ? Math.max(...filtered.map(c => c.level || 0)) : 0, [filtered, hasCustomLevels]);

    const viewCategories = useMemo(() => {
        if (!filterNb) return Array.from(new Set(flashcardCategories.map(c => c.name))).sort();
        const cats = flashcards.filter(f => f.notebookId === filterNb && f.category).map(f => f.category as string);
        const predefined = flashcardCategories.filter(c => !c.notebookId || c.notebookId === filterNb).map(c => c.name);
        return Array.from(new Set([...cats, ...predefined])).sort();
    }, [flashcards, filterNb, flashcardCategories]);

    // Build study deck based on phase selection (same logic as FlashcardsView)
    const studyDeck = useMemo(() => {
        let cards = [...filtered];
        if (hasCustomLevels) {
            const assignedCards = cards.filter(c => (c.level || 0) > 0);
            const levels = Array.from(new Set(assignedCards.map(c => c.level || 0))).sort((a, b) => a - b);
            const allPhases: typeof assignedCards[] = [];
            levels.forEach(lvl => {
                const lvlCards = assignedCards.filter(c => c.level === lvl);
                const phases = Array.from(new Set(lvlCards.map(c => c.phase || 1))).sort((a, b) => a - b);
                phases.forEach(ph => { allPhases.push(lvlCards.filter(c => (c.phase || 1) === ph)); });
            });
            const phaseIdx = studyPhase - 1;
            return phaseIdx >= 0 && phaseIdx < allPhases.length ? allPhases[phaseIdx] : [];
        }
        return cards;
    }, [filtered, studyPhase, hasCustomLevels]);

    // If studying
    if (view === 'study' && studyCards.length > 0) {
        return (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100%', width: '100%', background: C.bg, overflowY: 'auto' }}>
                <div style={{ maxWidth: 1200, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', padding: '40px 30px', flex: 1 }}>
                    <GameStudySession cards={studyCards} onExit={() => setView('map')} />
                </div>
            </div>
        );
    }

    // ── Map View ──
    const handleStartStudy = (phaseCards?: Flashcard[]) => {
        const cards = phaseCards || studyDeck;
        if (cards.length === 0) return;
        setStudyCards(shuffleArray([...cards]));
        setView('study');
    };

    // Build path data
    const assignedCards = filtered.filter(c => (c.level || 0) > 0);
    const levels = Array.from(new Set(assignedCards.map(c => c.level || 0))).sort((a, b) => a - b);

    type PhaseInfo = { levelNum: number; phaseIdx: number; cards: Flashcard[]; globalIdx: number };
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
        });
    });

    const phaseCompleted = allPhases.map(ph => ph.cards.length > 0 && ph.cards.every(c => (c.reviewCount || 0) >= 3));
    const phaseUnlocked = allPhases.map((_, i) => i === 0 || phaseCompleted[i - 1]);

    const NODE_SPACING = 100;
    const NODE_SIZE = 56;

    const phaseColors = [
        { bg: C.primary, border: '#2563EB', text: '#fff' },
        { bg: '#FBBF24', border: '#F59E0B', text: '#92400E' },
        { bg: '#F97316', border: '#EA580C', text: '#fff' },
        { bg: '#EC4899', border: '#DB2777', text: '#fff' },
        { bg: '#8B5CF6', border: '#7C3AED', text: '#fff' },
        { bg: '#14B8A6', border: '#0D9488', text: '#fff' },
    ];

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100%', width: '100%', background: C.bg, overflowY: 'auto' }}>
            <div style={{ maxWidth: 1200, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', padding: '40px 30px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                    <button onClick={() => setShowStudyGame(false)} style={{ width: 40, height: 40, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ArrowLeft size={20} />
                    </button>
                    <div style={{ flex: 1 }}>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: C.text, letterSpacing: '-0.03em', margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                            <MapIcon size={22} /> Mapa de Jogo
                        </h1>
                        <p style={{ fontSize: '0.8rem', color: C.muted, margin: 0, marginTop: 4 }}>Navegue pelos níveis e domine seus flashcards</p>
                    </div>
                    {/* Quick study button */}
                    <button onClick={() => handleStartStudy()} disabled={filtered.length === 0}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 24px', borderRadius: 14, border: 'none', background: filtered.length > 0 ? C.primary : C.border, color: filtered.length > 0 ? 'white' : C.faint, cursor: filtered.length > 0 ? 'pointer' : 'not-allowed', fontSize: '0.9rem', fontWeight: 800, transition: 'all 0.2s' }}>
                        <Brain size={18} /> Estudar Tudo ({filtered.length})
                    </button>
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 24, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: '6px 8px', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 160px', position: 'relative', minWidth: 0 }}>
                        <CustomSelect
                            value={filterNb}
                            onChange={setFilterNb}
                            options={[
                                { value: '', label: 'Todos os cadernos' },
                                ...notebooks.map(nb => ({ value: nb.id, label: nb.title }))
                            ]}
                            icon={<Filter size={13} />}
                        />
                    </div>
                    <div style={{ width: 1, height: 20, background: C.border, margin: '0 4px', flexShrink: 0 }} />
                    <div style={{ flex: '1 1 160px', position: 'relative', minWidth: 0 }}>
                        <CustomSelect
                            value={filterCat}
                            onChange={setFilterCat}
                            options={[
                                { value: '', label: 'Todas as categorias' },
                                ...viewCategories.map(cat => ({ value: cat, label: cat }))
                            ]}
                            icon={<Hash size={13} />}
                        />
                    </div>

                    {hasCustomLevels && (
                        <>
                            <div style={{ width: 1, height: 20, background: C.border, margin: '0 4px', flexShrink: 0 }} />
                            <div style={{ padding: '2px 7px', background: C.primaryDim, borderRadius: 5, color: C.primary, fontSize: '0.6rem', fontWeight: 900, letterSpacing: '0.3px' }}>
                                NÍVEIS PERSONALIZADOS ATIVOS
                            </div>
                            <div style={{ width: 1, height: 14, background: C.border, margin: '0 4px' }} />
                            <span style={{ fontSize: '0.72rem', color: C.faint, fontWeight: 700 }}>Nº</span>
                            <CustomSelect
                                value={studyPhase}
                                onChange={setStudyPhase}
                                options={Array.from({ length: maxLevel }).map((_, i) => ({ value: i + 1, label: (i + 1).toString() }))}
                                style={{ width: 'auto', minWidth: 60 }}
                            />
                        </>
                    )}
                </div>

                {/* ── PATH MAP ── */}
                <div style={{ width: '100%' }}>
                    {levels.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', color: C.faint }}>
                            <MapIcon size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
                            <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>Nenhum card atribuído ao mapa</div>
                            <div style={{ fontSize: '0.85rem' }}>Use o Editor de Mapa na página Flashcards para organizar seus cards em níveis</div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', alignItems: 'center', paddingBottom: 60 }}>
                            {levels.map((lvl, lvlIdx) => {
                                const phases = levelPhaseMap[lvl];
                                const lvlCards = assignedCards.filter(c => c.level === lvl);
                                const lvlMastered = lvlCards.filter(c => (c.reviewCount || 0) >= 3).length;
                                const lvlComplete = lvlMastered === lvlCards.length && lvlCards.length > 0;
                                const numPhases = phases.length;

                                return (
                                    <div key={lvl} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
                                        {/* Level Header */}
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 20, marginTop: lvlIdx > 0 ? 16 : 0, position: 'relative', zIndex: 2 }}>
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
                                            {/* Phase pills */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: C.bg, padding: '4px 8px', borderRadius: 8 }}>
                                                {phases.map((ph, pi) => {
                                                    const isComplete = phaseCompleted[ph.globalIdx];
                                                    return (
                                                        <div key={pi} style={{
                                                            width: 20, height: 8, borderRadius: 4,
                                                            background: isComplete ? '#22C55E' : C.border,
                                                            transition: 'background 0.4s',
                                                            boxShadow: isComplete ? '0 0 6px rgba(34,197,94,0.4)' : 'none',
                                                        }} title={`Fase ${pi + 1} — ${isComplete ? 'Concluída' : 'Pendente'}`} />
                                                    );
                                                })}
                                                <span style={{ fontSize: '0.6rem', fontWeight: 800, color: C.faint, marginLeft: 2 }}>
                                                    {phases.filter(ph => phaseCompleted[ph.globalIdx]).length}/{phases.length}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Node */}
                                        <div style={{ position: 'relative', width: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20 }}>
                                            {(() => {
                                                const isLevelUnlocked = lvlIdx === 0 || phases.length === 0 || phaseUnlocked[phases[0].globalIdx];
                                                const firstIncompletePhaseIdx = phases.findIndex(ph => !phaseCompleted[ph.globalIdx]);
                                                const activePhaseIdx = firstIncompletePhaseIdx === -1 ? phases.length - 1 : firstIncompletePhaseIdx;
                                                const activePhaseObj = phases[activePhaseIdx];
                                                const targetPhaseGlobalIdx = activePhaseObj ? activePhaseObj.globalIdx : 0;

                                                const amplitude = 60;
                                                const offsetX = Math.sin(lvlIdx * 1.5) * amplitude;
                                                const thisX = 140 + offsetX;

                                                let pPct = 0;
                                                if (activePhaseObj && !lvlComplete) {
                                                    const totalPoints = activePhaseObj.cards.length * 3;
                                                    const currentPoints = activePhaseObj.cards.reduce((acc, c) => acc + Math.min(c.reviewCount || 0, 3), 0);
                                                    pPct = totalPoints > 0 ? Math.min(currentPoints / totalPoints, 1) : 0;
                                                }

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
                                                        {/* Curve: Header -> Node */}
                                                        <svg style={{ position: 'absolute', top: -20, left: 0, width: 280, height: 20 + NODE_SIZE / 2, overflow: 'visible', zIndex: -1, pointerEvents: 'none' }}>
                                                            <path d={`M 140 0 C 140 10, ${thisX} 10, ${thisX} ${20 + NODE_SIZE / 2}`} fill="none" stroke={C.border} strokeWidth="14" strokeLinecap="round" />
                                                            {isLevelUnlocked && (
                                                                <path d={`M 140 0 C 140 10, ${thisX} 10, ${thisX} ${20 + NODE_SIZE / 2}`} fill="none" stroke="#22C55E" strokeWidth="14" strokeLinecap="round" />
                                                            )}
                                                        </svg>

                                                        {/* Curve: Node -> next Header */}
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
                                                                // Start study with this phase's cards
                                                                const phaseCards = activePhaseObj ? activePhaseObj.cards : lvlCards;
                                                                handleStartStudy(phaseCards);
                                                            }}
                                                        >
                                                            <motion.div
                                                                whileHover={!isLevelUnlocked ? {} : { scale: 1.1 }}
                                                                whileTap={!isLevelUnlocked ? {} : { scale: 0.95 }}
                                                                style={{
                                                                    width: NODE_SIZE, height: NODE_SIZE, borderRadius: '50%',
                                                                    background: bgColor,
                                                                    border: `5px solid ${borderColor}`,
                                                                    boxShadow: lvlComplete ? '0 6px 20px rgba(34,197,94,0.4)' : isLevelUnlocked ? `0 6px 20px ${borderColor}80` : '0 4px 12px rgba(0,0,0,0.08)',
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

                                                            {/* Progress ring */}
                                                            {!lvlComplete && isLevelUnlocked && pPct > 0 && (
                                                                <svg style={{ position: 'absolute', top: -10, left: -10, width: NODE_SIZE + 20, height: NODE_SIZE + 20, zIndex: 3, pointerEvents: 'none', transform: 'rotate(-90deg)' }}>
                                                                    <circle cx={(NODE_SIZE + 20) / 2} cy={(NODE_SIZE + 20) / 2} r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="6" />
                                                                    <circle cx={(NODE_SIZE + 20) / 2} cy={(NODE_SIZE + 20) / 2} r={r} fill="none" stroke={borderColor} strokeWidth="6"
                                                                        strokeDasharray={`${pPct * circ} ${circ}`}
                                                                        strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.5s ease-out' }} />
                                                                </svg>
                                                            )}

                                                            {/* Tooltip */}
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
                    )}
                </div>
            </div>
        </div>
    );
}
