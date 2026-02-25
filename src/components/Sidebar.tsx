import React, { useState, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronRight, ChevronLeft, ChevronDown, Star, Plus, Trash2,
    FileText, FolderPlus, Hash, Pencil, GripVertical,
    Search, LayoutGrid, Clock, Settings, User, Layers,
    LogOut, MoreVertical, Compass, Book, X,
    GraduationCap, Code, Languages, Calculator, FlaskConical, Globe, Music, Palette, PenTool, PieChart, School, Swords, Theater, Trophy, Zap, Heart, Cloud, Coffee, Ghost, Moon, Sun, Anchor, Bike, Briefcase, Camera, Car, DollarSign, Eye, Map, Phone, ShoppingCart, Smile, Wrench, Wallet,
    CheckCircle, MessageSquare, Bell, Bookmark, Calendar, Clipboard, Download, Flag, Image, Link, Mail, Mic, Paperclip, Send, Share2, Shield, Target, Tv, UserCheck, Video,
    Brain, HeartPulse, Activity, SmilePlus, Users, Handshake, Puzzle, Waves, Wind, Trees, Atom, Dna, Microscope, Biohazard, Stethoscope, Type, MessageCircle, Quote, Mic2, Podcast, Library, BookOpen,
    Terminal, Cpu, Database, Server, Smartphone, Laptop, Wifi, Rocket, Binary, Landmark, TrendingUp, Coins, Banknote, CreditCard, Presentation, Pill, Syringe, Thermometer, BriefcaseMedical, Bone, Mountain, Tent, Plane, MapPin, Dumbbell, Timer, Telescope, Brush, Scissors,
    Hammer, Cog, Lightbulb, Key, Home, HardHat, Play, Pause, SkipForward, Headphones, Speaker, Volume2, Film, Clapperboard, Gamepad2, UserPlus, UserMinus, Contact, Fingerprint
} from 'lucide-react';

const ICON_CATEGORIES = [
    {
        name: 'Psicologia & Emoções',
        icons: [
            { id: 'Brain', name: 'Mente', component: Brain },
            { id: 'HeartPulse', name: 'Pulso', component: HeartPulse },
            { id: 'Activity', name: 'Atividade', component: Activity },
            { id: 'SmilePlus', name: 'Humor', component: SmilePlus },
            { id: 'Users', name: 'Grupo', component: Users },
            { id: 'Handshake', name: 'Empatia', component: Handshake },
            { id: 'Heart', name: 'Coração', component: Heart },
            { id: 'Smile', name: 'Sorriso', component: Smile },
            { id: 'Ghost', name: 'Medo', component: Ghost },
        ]
    },
    {
        name: 'Idiomas & Comunicação',
        icons: [
            { id: 'Languages', name: 'Idiomas', component: Languages },
            { id: 'Globe', name: 'Global', component: Globe },
            { id: 'Type', name: 'Escrita', component: Type },
            { id: 'MessageCircle', name: 'Chat', component: MessageCircle },
            { id: 'Quote', name: 'Citação', component: Quote },
            { id: 'Mic2', name: 'Voz', component: Mic2 },
            { id: 'Podcast', name: 'Podcast', component: Podcast },
            { id: 'Library', name: 'Biblioteca', component: Library },
            { id: 'BookOpen', name: 'Leitura', component: BookOpen },
        ]
    },
    {
        name: 'Acadêmico & Científico',
        icons: [
            { id: 'GraduationCap', name: 'Formatura', component: GraduationCap },
            { id: 'Book', name: 'Livro', component: Book },
            { id: 'School', name: 'Escola', component: School },
            { id: 'Calculator', name: 'Cálculo', component: Calculator },
            { id: 'FlaskConical', name: 'Laboratório', component: FlaskConical },
            { id: 'Atom', name: 'Átomo', component: Atom },
            { id: 'Dna', name: 'Genética', component: Dna },
            { id: 'Microscope', name: 'Microscópio', component: Microscope },
            { id: 'Telescope', name: 'Telescópio', component: Telescope },
        ]
    },
    {
        name: 'Tecnologia & Inovação',
        icons: [
            { id: 'Code', name: 'Código', component: Code },
            { id: 'Terminal', name: 'Console', component: Terminal },
            { id: 'Cpu', name: 'Processador', component: Cpu },
            { id: 'Database', name: 'Banco de Dados', component: Database },
            { id: 'Server', name: 'Servidor', component: Server },
            { id: 'Binary', name: 'Binário', component: Binary },
            { id: 'Wifi', name: 'Conexão', component: Wifi },
            { id: 'Laptop', name: 'Notebook', component: Laptop },
            { id: 'Rocket', name: 'Startup', component: Rocket },
        ]
    },
    {
        name: 'Negócios & Finanças',
        icons: [
            { id: 'Briefcase', name: 'Trabalho', component: Briefcase },
            { id: 'Landmark', name: 'Banco', component: Landmark },
            { id: 'TrendingUp', name: 'Crescimento', component: TrendingUp },
            { id: 'Coins', name: 'Moedas', component: Coins },
            { id: 'Banknote', name: 'Dinheiro', component: Banknote },
            { id: 'CreditCard', name: 'Cartão', component: CreditCard },
            { id: 'PieChart', name: 'Gráfico', component: PieChart },
            { id: 'Presentation', name: 'Apresentação', component: Presentation },
            { id: 'Wallet', name: 'Carteira', component: Wallet },
        ]
    },
    {
        name: 'Saúde & Medicina',
        icons: [
            { id: 'Stethoscope', name: 'Estetoscópio', component: Stethoscope },
            { id: 'Pill', name: 'Remédio', component: Pill },
            { id: 'Syringe', name: 'Injeção', component: Syringe },
            { id: 'Thermometer', name: 'Temperatura', component: Thermometer },
            { id: 'BriefcaseMedical', name: 'Maleta Médica', component: BriefcaseMedical },
            { id: 'Bone', name: 'Ossos', component: Bone },
            { id: 'Biohazard', name: 'Risco Biológico', component: Biohazard },
            { id: 'HeartPulse', name: 'Batimentos', component: HeartPulse },
        ]
    },
    {
        name: 'Mídia & Jogos',
        icons: [
            { id: 'Gamepad2', name: 'Games', component: Gamepad2 },
            { id: 'Headphones', name: 'Áudio', component: Headphones },
            { id: 'Music', name: 'Música', component: Music },
            { id: 'Film', name: 'Filme', component: Film },
            { id: 'Clapperboard', name: 'Cinema', component: Clapperboard },
            { id: 'Camera', name: 'Foto', component: Camera },
            { id: 'Tv', name: 'Televisão', component: Tv },
            { id: 'Speaker', name: 'Som', component: Speaker },
            { id: 'Play', name: 'Play', component: Play },
        ]
    },
    {
        name: 'Ferramentas & Casa',
        icons: [
            { id: 'Home', name: 'Início', component: Home },
            { id: 'Hammer', name: 'Martelo', component: Hammer },
            { id: 'Wrench', name: 'Chave Inglesa', component: Wrench },
            { id: 'Cog', name: 'Engrenagem', component: Cog },
            { id: 'HardHat', name: 'Segurança', component: HardHat },
            { id: 'Lightbulb', name: 'Ideia', component: Lightbulb },
            { id: 'Key', name: 'Chave', component: Key },
            { id: 'ShoppingCart', name: 'Compras', component: ShoppingCart },
            { id: 'Wallet', name: 'Carteira', component: Wallet },
        ]
    },
    {
        name: 'Pessoas & Social',
        icons: [
            { id: 'Users', name: 'Comunidade', component: Users },
            { id: 'UserPlus', name: 'Seguir', component: UserPlus },
            { id: 'Contact', name: 'Contato', component: Contact },
            { id: 'Fingerprint', name: 'Identidade', component: Fingerprint },
            { id: 'MessageSquare', name: 'Mensagem', component: MessageSquare },
            { id: 'Share2', name: 'Compartilhar', component: Share2 },
            { id: 'Shield', name: 'Proteção', component: Shield },
            { id: 'Heart', name: 'Amor', component: Heart },
            { id: 'Handshake', name: 'Acordo', component: Handshake },
        ]
    },
    {
        name: 'Esportes & Aventura',
        icons: [
            { id: 'Dumbbell', name: 'Academia', component: Dumbbell },
            { id: 'Trophy', name: 'Troféu', component: Trophy },
            { id: 'Target', name: 'Objetivo', component: Target },
            { id: 'Timer', name: 'Cronômetro', component: Timer },
            { id: 'Bike', name: 'Bicicleta', component: Bike },
            { id: 'Mountain', name: 'Montanha', component: Mountain },
            { id: 'Tent', name: 'Acampamento', component: Tent },
            { id: 'Plane', name: 'Viagem', component: Plane },
            { id: 'MapPin', name: 'Localização', component: MapPin },
        ]
    },
    {
        name: 'Criatividade & Lazer',
        icons: [
            { id: 'Palette', name: 'Arte', component: Palette },
            { id: 'Brush', name: 'Pintura', component: Brush },
            { id: 'PenTool', name: 'Desenho', component: PenTool },
            { id: 'Music', name: 'Música', component: Music },
            { id: 'Theater', name: 'Teatro', component: Theater },
            { id: 'Camera', name: 'Foto', component: Camera },
            { id: 'Scissors', name: 'Corte', component: Scissors },
            { id: 'Puzzle', name: 'Lógica', component: Puzzle },
            { id: 'Zap', name: 'Energia', component: Zap },
        ]
    },
    {
        name: 'Natureza & Vida',
        icons: [
            { id: 'Trees', name: 'Árvores', component: Trees },
            { id: 'Waves', name: 'Oceano', component: Waves },
            { id: 'Wind', name: 'Ar', component: Wind },
            { id: 'Cloud', name: 'Tempo', component: Cloud },
            { id: 'Sun', name: 'Sol', component: Sun },
            { id: 'Moon', name: 'Lua', component: Moon },
            { id: 'Coffee', name: 'Pausa', component: Coffee },
            { id: 'Anchor', name: 'Estabilidade', component: Anchor },
        ]
    }
];

const ICON_MAP: Record<string, any> = {};
ICON_CATEGORIES.forEach(cat => cat.icons.forEach(ico => ICON_MAP[ico.id] = ico.component));

// Adicionando ícones legados ou não categorizados ao MAP
const LEGACY_ICONS = {
    Swords, Smartphone, Map, Phone,
    CheckCircle, Bell, Bookmark, Calendar, Clipboard, Download, Flag, Image, Link, Mail, Mic, Paperclip, Send, UserCheck, Video,
    FileText, Star, Volume2, Pause, SkipForward, UserMinus
};
Object.assign(ICON_MAP, LEGACY_ICONS);
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
    useDroppable,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Page, PageLayout } from '@/types';

/* ─── Design Tokens ─── */
const C = {
    bg: 'var(--bg)',
    surface: 'var(--surface)',
    hover: 'var(--hover)',
    border: 'var(--border)',
    text: 'var(--text)',
    muted: 'var(--muted)',
    textFaint: 'var(--text-faint)',
    primary: 'var(--primary)',
    primaryDim: 'var(--primary-dim)',
    danger: 'var(--danger)',
};

export function Sidebar() {
    const {
        notebooks, activeNotebookId, setActiveNotebook,
        pages, activePageId, setActivePage,
        deleteNotebook, createSection, getNotebookPages,
        sidebarOpen, createPage, updateNotebook,
        updatePage, deletePage, updateSection, deleteSection,
        reorderPages, reorderRootItems, createNotebook, setShowSettings, performSearch,
        showFlashcards, setShowFlashcards,
        showStudyGame, setShowStudyGame,
        settings
    } = useAppStore();

    const [expandedNotebooks, setExpandedNotebooks] = useState<Set<string>>(new Set());
    const [editingNotebookId, setEditingNotebookId] = useState<string | null>(null);
    const [editingPageId, setEditingPageId] = useState<string | null>(null);
    const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
    const [showNewSection, setShowNewSection] = useState<string | null>(null);
    const [newSectionTitle, setNewSectionTitle] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isPrincipalOpen, setIsPrincipalOpen] = useState(true);
    const [activePrincipalLink, setActivePrincipalLink] = useState('Explorar');
    const [showAllNotebooksModal, setShowAllNotebooksModal] = useState(false);
    const [showRecentsModal, setShowRecentsModal] = useState(false);
    const [showStarredModal, setShowStarredModal] = useState(false);
    const [settingsNotebookId, setSettingsNotebookId] = useState<string | null>(null);
    const [settingsPageId, setSettingsPageId] = useState<string | null>(null);
    const [recentsSearchQuery, setRecentsSearchQuery] = useState('');
    const [starredSearchQuery, setStarredSearchQuery] = useState('');
    const [notebookTagInput, setNotebookTagInput] = useState('');
    const [pageTagInput, setPageTagInput] = useState('');
    const [iconSearchQuery, setIconSearchQuery] = useState('');
    const [pageMenu, setPageMenu] = useState<{ notebookId: string, sectionId?: string, x: number, y: number } | null>(null);
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
    const [unsectionedExpanded, setUnsectionedExpanded] = useState(true);

    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scrollLeft = () => {
        if (scrollContainerRef.current) scrollContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    };
    const scrollRight = () => {
        if (scrollContainerRef.current) scrollContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    };

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    if (!sidebarOpen) return null;

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;
        const activeIdStr = active.id.toString();
        const overIdStr = over.id.toString();
        if (activeIdStr === overIdStr) return;
        if (over.id === 'drawing-canvas') return;

        const activePage = pages.find(p => p.id === activeIdStr);
        const activeSection = notebooks.find(n => n.id === activeNotebookId)?.sections.find(s => s.id === activeIdStr);

        const notebook = notebooks.find(n => n.id === activeNotebookId);
        if (!notebook) return;

        // Unified items lists
        const nbPages = getNotebookPages(notebook.id);
        const unsectionedPageIds = nbPages.filter(p => !p.sectionId).map(p => p.id);
        const sectionIds = notebook.sections.map(s => s.id);
        const currentRootOrder = notebook.rootOrder || [...unsectionedPageIds, ...sectionIds];

        // --- CASE 1: Dragging a Page ---
        if (activePage && activePage.notebookId === notebook.id) {
            const overSection = notebook.sections.find(s => s.id === overIdStr);
            const overPage = pages.find(p => p.id === overIdStr);

            // A. Move into a section header OR pull out of its own section
            if (overSection) {
                if (activePage.sectionId === overSection.id) {
                    // Pulling out of its own section to the root level!
                    // Place it JUST ABOVE the section header
                    updatePage(activePage.id, { sectionId: undefined });
                    const nextRoot = currentRootOrder.filter(id => id !== activeIdStr);
                    const overIdx = nextRoot.indexOf(overIdStr);
                    if (overIdx !== -1) nextRoot.splice(overIdx, 0, activeIdStr);
                    reorderRootItems(notebook.id, nextRoot);
                } else {
                    // Move into a DIFFERENT section
                    updatePage(activePage.id, { sectionId: overSection.id });
                    if (!activePage.sectionId) {
                        const newRoot = currentRootOrder.filter(id => id !== activeIdStr);
                        reorderRootItems(notebook.id, newRoot);
                    }
                }
                return;
            }

            // B. dropped over another page
            if (overPage) {
                if (activePage.sectionId === overPage.sectionId) {
                    // Internal reorder (same section or both at root)
                    const filteredPages = nbPages.filter(p => p.sectionId === activePage.sectionId);
                    const oldIdx = filteredPages.findIndex(p => p.id === activeIdStr);
                    const newIdx = filteredPages.findIndex(p => p.id === overIdStr);
                    if (oldIdx !== -1 && newIdx !== -1) {
                        const newOrder = arrayMove(filteredPages, oldIdx, newIdx);
                        reorderPages(notebook.id, newOrder.map(p => p.id));

                        // Sync rootOrder if they were root pages
                        if (!activePage.sectionId) {
                            const oldR = currentRootOrder.indexOf(activeIdStr);
                            const newR = currentRootOrder.indexOf(overIdStr);
                            if (oldR !== -1 && newR !== -1) {
                                const nextRoot = arrayMove(currentRootOrder, oldR, newR);
                                reorderRootItems(notebook.id, nextRoot);
                            }
                        }
                    }
                } else {
                    // Moving between different contexts (different sections or section <-> root)
                    updatePage(activePage.id, { sectionId: overPage.sectionId });

                    if (!overPage.sectionId) {
                        // Moving TO root: place at specific position in rootOrder
                        const nextRoot = [...currentRootOrder.filter(id => id !== activeIdStr)];
                        const overIdx = currentRootOrder.indexOf(overIdStr);
                        if (overIdx !== -1) nextRoot.splice(overIdx, 0, activeIdStr);
                        reorderRootItems(notebook.id, nextRoot);
                    } else if (!activePage.sectionId) {
                        // Moving FROM root TO a section via its page
                        const nextRoot = currentRootOrder.filter(id => id !== activeIdStr);
                        reorderRootItems(notebook.id, nextRoot);
                    }
                }
                return;
            }

            // C. Dropped over something else in currentRootOrder (fallback)
            if (currentRootOrder.includes(overIdStr) && !activePage.sectionId) {
                const oldR = currentRootOrder.indexOf(activeIdStr);
                const newR = currentRootOrder.indexOf(overIdStr);
                if (oldR !== -1 && newR !== -1) {
                    const nextRoot = arrayMove(currentRootOrder, oldR, newR);
                    reorderRootItems(notebook.id, nextRoot);
                }
                return;
            }
        }

        // --- CASE 2: Dragging a Section ---
        if (activeSection) {
            if (currentRootOrder.includes(activeIdStr) && currentRootOrder.includes(overIdStr)) {
                const oldR = currentRootOrder.indexOf(activeIdStr);
                const newR = currentRootOrder.indexOf(overIdStr);
                const nextRoot = arrayMove(currentRootOrder, oldR, newR);
                reorderRootItems(notebook.id, nextRoot);
            }
        }
    };

    const toggleExpand = (id: string) => {
        const next = new Set(expandedNotebooks);
        if (next.has(id)) next.delete(id); else next.add(id);
        setExpandedNotebooks(next);
    };

    const handleNewNotebook = () => {
        const colors = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6', '#06b6d4'];
        const colorBgs = ['#eef2ff', '#fdf2f8', '#f0fdfa', '#fffbeb', '#f5f3ff', '#ecfeff'];
        const idx = notebooks.length % colors.length;
        const nb = createNotebook(`Caderno ${notebooks.length + 1}`, colors[idx], colorBgs[idx]);
        setActiveNotebook(nb.id);
    };

    const handleCreateSection = (notebookId: string) => {
        if (newSectionTitle.trim()) {
            createSection(notebookId, newSectionTitle.trim(), '#888');
            setNewSectionTitle('');
            setShowNewSection(null);
        }
    };

    const filteredNotebooks = notebooks.filter(n =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const starredCount = pages.filter(p => p.isStarred).length + notebooks.filter(n => n.isStarred).length;

    return (
        <>
            <aside
                style={{
                    width: '320px',
                    background: C.bg,
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden',
                    borderRight: `1px solid ${C.border}`,
                    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                    position: 'relative',
                    zIndex: 20,
                    flexShrink: 0,
                    transition: 'all 0.3s ease',
                }}
            >
                {/* ── Top section ── */}
                <div style={{ padding: '24px 20px 12px 20px' }}>
                    {/* Profile Widget */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '10px 14px',
                            borderRadius: '12px',
                            background: C.surface,
                            border: `1px solid ${C.border}`,
                            cursor: 'pointer',
                            marginBottom: '24px',
                            transition: 'background 0.2s ease',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = C.hover)}
                        onMouseLeave={e => (e.currentTarget.style.background = C.surface)}
                    >
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '10px',
                            background: C.primary, display: 'flex', alignItems: 'center',
                            justifyContent: 'center', color: '#fff', flexShrink: 0,
                        }}>
                            <User size={18} strokeWidth={2} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <h3 style={{ fontSize: '15px', fontWeight: 600, color: C.text, margin: 0, lineHeight: 1.3 }}>CadernoUni</h3>
                            <p style={{ fontSize: '11px', color: C.textFaint, margin: 0, letterSpacing: '0.5px' }}>Workspace</p>
                        </div>
                        <div
                            onClick={() => setShowSettings(true)}
                            style={{
                                width: '30px', height: '30px', borderRadius: '8px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: C.textFaint, transition: 'color 0.2s ease',
                            }}>
                            <Settings size={16} strokeWidth={2} />
                        </div>
                    </div>
                </div>

                {/* ── Quick Links ── */}
                <div style={{ padding: '8px 20px 16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', marginBottom: '10px', cursor: 'pointer' }} onClick={() => setIsPrincipalOpen(!isPrincipalOpen)}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: C.textFaint, textTransform: 'uppercase', letterSpacing: '1.5px' }}>Principal</span>
                        {isPrincipalOpen ? <ChevronDown size={14} color={C.textFaint} /> : <ChevronRight size={14} color={C.textFaint} />}
                    </div>
                    <AnimatePresence initial={false}>
                        {isPrincipalOpen && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={settings.fluidUI ? { opacity: { duration: 0.2 }, height: { type: 'spring', stiffness: 450, damping: 30 } } : { duration: 0.15, ease: 'easeOut' }}
                                style={{ overflow: 'hidden' }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', paddingBottom: '4px' }}>
                                    <QuickLink
                                        icon={<Compass size={18} />}
                                        label="Explorar"
                                        count={0}
                                        active={activePrincipalLink === 'Explorar' && !activePageId && !showFlashcards && !showStudyGame}
                                        onClick={() => {
                                            setActivePrincipalLink('Explorar');
                                            setSearchQuery('');
                                            performSearch('');
                                            setShowFlashcards(false);
                                            setShowStudyGame(false);
                                            setActivePage(null as any);
                                        }}
                                    />
                                    <QuickLink icon={<Clock size={18} />} label="Recentes" count={0} active={showRecentsModal} onClick={() => setShowRecentsModal(true)} />
                                    <QuickLink icon={<Star size={18} />} label="Favoritos" count={starredCount} active={showStarredModal} onClick={() => setShowStarredModal(true)} />
                                    <QuickLink icon={<Layers size={18} />} label="Flashcards" count={0} active={showFlashcards} onClick={() => setShowFlashcards(true)} />
                                    {/* <QuickLink icon={<Gamepad2 size={18} />} label="Modo Jogo" count={0} active={showStudyGame} onClick={() => setShowStudyGame(true)} /> */}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* ── Notebooks + Pages scrollable area ── */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px', marginBottom: '4px' }} className="custom-scrollbar">
                    {/* Section header */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 4px 12px 4px', borderTop: `1px solid ${C.border}`, marginTop: '4px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: C.textFaint, textTransform: 'uppercase', letterSpacing: '1.5px' }}>Meus Cadernos</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                            {/* <SidebarIconBtn onClick={scrollLeft}><ChevronLeft size={14} /></SidebarIconBtn>
                            <SidebarIconBtn onClick={scrollRight}><ChevronRight size={14} /></SidebarIconBtn> */}
                            <SidebarIconBtn onClick={() => setShowAllNotebooksModal(true)} title="Todos os Cadernos"><LayoutGrid size={18} /></SidebarIconBtn>
                        </div>
                    </div>

                    {/* 
                    <div style={{ position: 'relative', marginBottom: '8px', padding: '0 4px' }}>
                        <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.textFaint }} size={15} strokeWidth={2} />
                        <input
                            type="text"
                            placeholder="Pesquisar cadernos..."
                            style={{
                                width: '100%', background: C.surface, border: `1px solid ${C.border}`,
                                borderRadius: '10px', padding: '8px 12px 8px 36px',
                                fontSize: '13px', color: C.text, outline: 'none',
                                fontFamily: 'inherit', transition: 'border-color 0.2s ease',
                            }}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={e => (e.currentTarget.style.borderColor = C.primary)}
                            onBlur={e => (e.currentTarget.style.borderColor = C.border)}
                        />
                    </div>
                    */}

                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        {/* Notebook cards (Commented) 
                        <div ref={scrollContainerRef} style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '16px', paddingTop: '4px' }} className="custom-scrollbar">
                            {filteredNotebooks.map(notebook => {
                                const nbPages = getNotebookPages(notebook.id);
                                const isActive = notebook.id === activeNotebookId;

                                return (
                                    <div key={notebook.id} style={{ flexShrink: 0, width: '74px' }}>
                                        <NotebookCard
                                            notebook={notebook}
                                            nbPages={nbPages}
                                            isActive={isActive}
                                            isEditing={editingNotebookId === notebook.id}
                                            onClick={() => setActiveNotebook(notebook.id)}
                                            onDoubleClick={() => setEditingNotebookId(notebook.id)}
                                            onEditChange={(val: string) => updateNotebook(notebook.id, { title: val })}
                                            onEditEnd={() => setEditingNotebookId(null)}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                        */}

                        {/* Pages / Sections */}
                        {activeNotebookId && (
                            <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: '16px', marginTop: '4px' }}>
                                <div style={{ padding: '0 4px 14px 4px' }}>
                                    {(() => {
                                        const activeNotebook = notebooks.find(n => n.id === activeNotebookId);
                                        return activeNotebook ? (
                                            <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '4px', height: '16px', background: activeNotebook.color || C.primary, borderRadius: '2px' }} />
                                                <h3 style={{ fontSize: '15px', fontWeight: 700, color: C.text, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {activeNotebook.title}
                                                </h3>
                                            </div>
                                        ) : null;
                                    })()}
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '11px', fontWeight: 600, color: C.textFaint, textTransform: 'uppercase', letterSpacing: '1.5px' }}>Páginas / Seções</span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                                            <SidebarIconBtn onClick={(e) => { if (activeNotebookId) setPageMenu({ notebookId: activeNotebookId, x: e.clientX, y: e.clientY }); }} title="Nova Página">
                                                <Plus size={14} />
                                            </SidebarIconBtn>
                                            <SidebarIconBtn onClick={() => { if (activeNotebookId) setShowNewSection(activeNotebookId); }} title="Nova Seção">
                                                <FolderPlus size={14} />
                                            </SidebarIconBtn>
                                        </div>
                                    </div>
                                </div>

                                {(() => {
                                    const activeNotebook = notebooks.find(n => n.id === activeNotebookId);
                                    if (!activeNotebook) return null;

                                    const nbPages = getNotebookPages(activeNotebook.id);
                                    const unsectionedPages = nbPages.filter(p => !p.sectionId);
                                    const sectionIds = activeNotebook.sections.map(s => s.id);
                                    const pageIds = unsectionedPages.map(p => p.id);

                                    // Unified root order
                                    const rootItems = activeNotebook.rootOrder || [...pageIds, ...sectionIds];
                                    // Filter to ensure existence (handle deletions)
                                    const validItems = rootItems.filter(id =>
                                        pageIds.includes(id) || sectionIds.includes(id)
                                    );
                                    // Add missing items if any
                                    const finalItems = [...validItems, ...pageIds.filter(id => !validItems.includes(id)), ...sectionIds.filter(id => !validItems.includes(id))];

                                    return (
                                        <div style={{ paddingBottom: '24px' }}>
                                            <SortableContext items={finalItems} strategy={verticalListSortingStrategy}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    {finalItems.map(itemId => {
                                                        const page = unsectionedPages.find(p => p.id === itemId);
                                                        if (page) {
                                                            return (
                                                                <SortablePageItem
                                                                    key={page.id} page={page}
                                                                    isActive={page.id === activePageId && !showFlashcards && !showStudyGame}
                                                                    isEditing={editingPageId === page.id}
                                                                    setEditingId={setEditingPageId}
                                                                    onClick={() => { setActivePage(page.id); setShowFlashcards(false); setShowStudyGame(false); }}
                                                                    onUpdate={(updates: any) => updatePage(page.id, updates)}
                                                                    onDelete={() => { if (confirm('Excluir página?')) deletePage(page.id); }}
                                                                    onOpenSettings={() => setSettingsPageId(page.id)}
                                                                />
                                                            );
                                                        }

                                                        const section = activeNotebook.sections.find(s => s.id === itemId);
                                                        if (section) {
                                                            const isExpanded = expandedSections.has(section.id);
                                                            return (
                                                                <SortableSection
                                                                    key={section.id}
                                                                    section={section}
                                                                    isEditing={editingSectionId === section.id}
                                                                    setEditingId={setEditingSectionId}
                                                                    isExpanded={isExpanded}
                                                                    onToggle={() => {
                                                                        const next = new Set(expandedSections);
                                                                        if (next.has(section.id)) next.delete(section.id); else next.add(section.id);
                                                                        setExpandedSections(next);
                                                                    }}
                                                                    onUpdate={(title: string) => updateSection(activeNotebook.id, section.id, title)}
                                                                    onDelete={() => { if (confirm('Excluir seção?')) deleteSection(activeNotebook.id, section.id); }}
                                                                    onShowPageMenu={(e: React.MouseEvent) => setPageMenu({ notebookId: activeNotebookId, sectionId: section.id, x: e.clientX, y: e.clientY })}
                                                                    pages={nbPages.filter(p => p.sectionId === section.id)}
                                                                    activePageId={showFlashcards || showStudyGame ? null : activePageId}
                                                                    editingPageId={editingPageId}
                                                                    setEditingPageId={setEditingPageId}
                                                                    setActivePage={setActivePage}
                                                                    updatePage={updatePage}
                                                                    deletePage={deletePage}
                                                                    setSettingsPageId={setSettingsPageId}
                                                                    reorderPages={reorderPages}
                                                                    setShowFlashcards={setShowFlashcards}
                                                                    setShowStudyGame={setShowStudyGame}
                                                                />
                                                            );
                                                        }
                                                        return null;
                                                    })}
                                                </div>
                                            </SortableContext>



                                            {showNewSection === activeNotebook.id && (
                                                <div style={{ marginTop: '8px' }}>
                                                    <input
                                                        autoFocus
                                                        style={{
                                                            width: '100%', background: C.surface, borderRadius: '8px',
                                                            padding: '10px 12px', fontSize: '13px', color: C.text,
                                                            outline: 'none', border: `1px solid ${C.primary}`,
                                                            fontFamily: 'inherit', transition: 'border-color 0.2s ease',
                                                        }}
                                                        placeholder="Nome da seção..."
                                                        value={newSectionTitle}
                                                        onChange={e => setNewSectionTitle(e.target.value)}
                                                        onKeyDown={e => { if (e.key === 'Enter') handleCreateSection(activeNotebook.id); if (e.key === 'Escape') setShowNewSection(null); }}
                                                        onBlur={() => setShowNewSection(null)}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}
                            </div>
                        )}
                    </DndContext>
                </div>

                {/* ── Footer ── */}
                <div style={{ padding: '8px 20px 12px 20px', borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
                    <div
                        style={{
                            display: 'flex', alignItems: 'center', gap: '10px',
                            padding: '10px 12px', borderRadius: '10px',
                            cursor: 'pointer', transition: 'background 0.2s ease',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; (e.currentTarget.querySelector('.logout-icon') as any).style.color = C.danger; (e.currentTarget.querySelector('.logout-text') as any).style.color = C.danger; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; (e.currentTarget.querySelector('.logout-icon') as any).style.color = C.muted; (e.currentTarget.querySelector('.logout-text') as any).style.color = C.muted; }}
                    >
                        <LogOut className="logout-icon" size={16} strokeWidth={2} style={{ color: C.muted, transition: 'color 0.2s ease' }} />
                        <span className="logout-text" style={{ fontSize: '13px', fontWeight: 500, color: C.muted, transition: 'color 0.2s ease' }}>Sair da Conta</span>
                    </div>
                </div>
            </aside>

            <AnimatePresence>
                {pageMenu && (
                    <div
                        style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 }}
                        onClick={() => setPageMenu(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 5 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 5 }}
                            transition={settings.fluidUI ? { type: 'spring', stiffness: 400, damping: 25 } : { duration: 0.15, ease: 'easeOut' }}
                            style={{
                                position: 'fixed',
                                top: pageMenu.y,
                                left: pageMenu.x,
                                background: C.bg,
                                border: `1px solid ${C.border}`,
                                borderRadius: '12px',
                                boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                                padding: '6px',
                                minWidth: '180px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                            }}
                            onClick={e => e.stopPropagation()}
                        >
                            <button
                                onClick={() => {
                                    const p = createPage(pageMenu.notebookId, undefined, 'default');
                                    setActivePage(p.id);
                                    setShowFlashcards(false);
                                    setShowStudyGame(false);
                                    setPageMenu(null);
                                }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '10px',
                                    padding: '10px 12px', borderRadius: '8px', border: 'none',
                                    background: 'transparent', color: C.text, fontSize: '13px',
                                    textAlign: 'left', cursor: 'pointer', transition: 'background 0.2s ease',
                                    width: '100%', fontWeight: 500,
                                }}
                                className="hover:bg-hover"
                                onMouseEnter={e => e.currentTarget.style.background = C.hover}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                                <FileText size={16} style={{ color: C.textFaint }} />
                                <span>Página Padrão</span>
                            </button>
                            <button
                                onClick={() => {
                                    const p = createPage(pageMenu.notebookId, undefined, 'cornell');
                                    setActivePage(p.id);
                                    setShowFlashcards(false);
                                    setShowStudyGame(false);
                                    setPageMenu(null);
                                }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '10px',
                                    padding: '10px 12px', borderRadius: '8px', border: 'none',
                                    background: 'transparent', color: C.text, fontSize: '13px',
                                    textAlign: 'left', cursor: 'pointer', transition: 'background 0.2s ease',
                                    width: '100%', fontWeight: 500,
                                }}
                                className="hover:bg-hover"
                                onMouseEnter={e => e.currentTarget.style.background = C.hover}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                                <GraduationCap size={16} style={{ color: C.primary }} />
                                <span>Método Cornell</span>
                            </button>
                            <button
                                onClick={() => {
                                    const p = createPage(pageMenu.notebookId, undefined, 'japanese');
                                    setActivePage(p.id);
                                    setShowFlashcards(false);
                                    setShowStudyGame(false);
                                    setPageMenu(null);
                                }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '10px',
                                    padding: '10px 12px', borderRadius: '8px', border: 'none',
                                    background: 'transparent', color: C.text, fontSize: '13px',
                                    textAlign: 'left', cursor: 'pointer', transition: 'background 0.2s ease',
                                    width: '100%', fontWeight: 500,
                                }}
                                className="hover:bg-hover"
                                onMouseEnter={e => e.currentTarget.style.background = C.hover}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                                <span style={{ fontSize: 16 }}>🇯🇵</span>
                                <span>Caderno de Japonês</span>
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {showAllNotebooksModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
                    zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} onClick={() => setShowAllNotebooksModal(false)}>
                    <div style={{
                        width: '90%', maxWidth: '800px', height: '80vh',
                        background: C.bg, borderRadius: '24px', padding: '32px',
                        display: 'flex', flexDirection: 'column', gap: '32px',
                        boxShadow: '0 24px 64px rgba(0,0,0,0.3)', border: `1px solid ${C.border}`,
                    }} onClick={e => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: 44, height: 44, borderRadius: 12, background: C.primaryDim, color: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <LayoutGrid size={22} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: C.text }}>Todos os Cadernos</h2>
                                    <p style={{ fontSize: '13px', margin: 0, color: C.muted, marginTop: '2px' }}>Acesse e organize sua biblioteca completa.</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <button
                                    onClick={() => {
                                        handleNewNotebook();
                                        // Optional: setShowAllNotebooksModal(false); // If you want to close the modal after creation
                                    }}
                                    style={{
                                        height: 36, padding: '0 16px', borderRadius: '10px', background: C.primary,
                                        border: 'none', cursor: 'pointer', display: 'flex',
                                        alignItems: 'center', gap: '8px', color: '#fff',
                                        transition: 'all 0.2s ease', fontWeight: 600, fontSize: '13px'
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.opacity = '0.9'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'none'; }}
                                >
                                    <Plus size={18} strokeWidth={2.5} />
                                    <span>Novo Caderno</span>
                                </button>
                                <button
                                    onClick={() => setShowAllNotebooksModal(false)}
                                    style={{
                                        width: 36, height: 36, borderRadius: '10px', background: C.surface,
                                        border: `1px solid ${C.border}`, cursor: 'pointer', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center', color: C.text,
                                        transition: 'all 0.2s ease'
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.transform = 'scale(1.05)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = C.surface; e.currentTarget.style.transform = 'none'; }}
                                >
                                    <X size={18} strokeWidth={2.5} />
                                </button>
                            </div>
                        </div>

                        {/* Modal Search */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                            <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.textFaint }} size={16} strokeWidth={2} />
                            <input
                                type="text"
                                placeholder="Filtrar cadernos neste acervo..."
                                style={{
                                    width: '100%', background: C.surface, border: `1px solid ${C.border}`,
                                    borderRadius: '12px', padding: '12px 16px 12px 42px',
                                    fontSize: '14px', color: C.text, outline: 'none',
                                    fontFamily: 'inherit', transition: 'border-color 0.2s ease',
                                }}
                                onFocus={e => (e.currentTarget.style.borderColor = C.primary)}
                                onBlur={e => (e.currentTarget.style.borderColor = C.border)}
                                onChange={e => {
                                    const val = e.target.value.toLowerCase();
                                    const cards = document.querySelectorAll('.modal-nb-card');
                                    cards.forEach((card: any) => {
                                        card.style.display = card.getAttribute('data-title').toLowerCase().includes(val) ? 'block' : 'none';
                                    });
                                }}
                            />
                        </div>

                        {/* Modal Grid */}
                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: '24px', paddingBottom: '32px' }} className="custom-scrollbar">
                            {notebooks.map(notebook => {
                                const nbPages = getNotebookPages(notebook.id);
                                return (
                                    <div key={notebook.id} className="modal-nb-card" data-title={notebook.title} style={{ width: '132px', flexShrink: 0 }}>
                                        <NotebookCard
                                            notebook={notebook}
                                            nbPages={nbPages}
                                            isActive={notebook.id === activeNotebookId}
                                            isEditing={editingNotebookId === notebook.id}
                                            onClick={() => { setActiveNotebook(notebook.id); setShowAllNotebooksModal(false); setShowFlashcards(false); setShowStudyGame(false); }}
                                            onDoubleClick={() => setEditingNotebookId(notebook.id)}
                                            onEditChange={(val: string) => updateNotebook(notebook.id, { title: val })}
                                            onEditEnd={() => setEditingNotebookId(null)}
                                            onOpenSettings={() => setSettingsNotebookId(notebook.id)}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {showRecentsModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
                    zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} onClick={() => setShowRecentsModal(false)}>
                    <div style={{
                        width: '90%', maxWidth: '600px', height: '70vh',
                        background: C.bg, borderRadius: '24px', padding: '32px',
                        display: 'flex', flexDirection: 'column', gap: '24px',
                        boxShadow: '0 24px 64px rgba(0,0,0,0.3)', border: `1px solid ${C.border}`,
                    }} onClick={e => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: 44, height: 44, borderRadius: 12, background: C.primaryDim, color: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Clock size={22} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: C.text }}>Histórico Recente</h2>
                                    <p style={{ fontSize: '13px', margin: 0, color: C.muted, marginTop: '2px' }}>Páginas que você abriu ou editou recentemente.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowRecentsModal(false)}
                                style={{
                                    width: 36, height: 36, borderRadius: '50%', background: C.surface,
                                    border: `1px solid ${C.border}`, cursor: 'pointer', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center', color: C.text,
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.transform = 'scale(1.05)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = C.surface; e.currentTarget.style.transform = 'none'; }}
                            >
                                <X size={18} strokeWidth={2.5} />
                            </button>
                        </div>

                        {/* Search in history */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                            <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.textFaint }} size={16} strokeWidth={2} />
                            <input
                                type="text"
                                placeholder="Pesquisar no seu histórico de páginas..."
                                value={recentsSearchQuery}
                                onChange={e => setRecentsSearchQuery(e.target.value)}
                                style={{
                                    width: '100%', background: C.surface, border: `1px solid ${C.border}`,
                                    borderRadius: '12px', padding: '12px 16px 12px 42px',
                                    fontSize: '14px', color: C.text, outline: 'none',
                                    fontFamily: 'inherit', transition: 'border-color 0.2s ease',
                                }}
                                onFocus={e => (e.currentTarget.style.borderColor = C.primary)}
                                onBlur={e => (e.currentTarget.style.borderColor = C.border)}
                            />
                        </div>

                        {/* List */}
                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', paddingRight: '8px' }} className="custom-scrollbar">
                            {(() => {
                                const filtered = pages.filter(p =>
                                    p.title.toLowerCase().includes(recentsSearchQuery.toLowerCase()) ||
                                    (notebooks.find(n => n.id === p.notebookId)?.title.toLowerCase().includes(recentsSearchQuery.toLowerCase()))
                                );

                                const sortedPages = [...filtered].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
                                if (sortedPages.length === 0) {
                                    return <div style={{ color: C.textFaint, textAlign: 'center', marginTop: '40px' }}>Nenhuma página recente</div>;
                                }

                                const groups: { [key: string]: Page[] } = {
                                    'Hoje': [],
                                    'Ontem': [],
                                    'Última Semana': [],
                                    'Anteriores': []
                                };

                                const now = new Date();
                                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                                const yesterday = new Date(today);
                                yesterday.setDate(yesterday.getDate() - 1);
                                const lastWeek = new Date(today);
                                lastWeek.setDate(lastWeek.getDate() - 7);

                                sortedPages.forEach(p => {
                                    const d = new Date(p.updatedAt);
                                    if (d >= today) groups['Hoje'].push(p);
                                    else if (d >= yesterday) groups['Ontem'].push(p);
                                    else if (d >= lastWeek) groups['Última Semana'].push(p);
                                    else groups['Anteriores'].push(p);
                                });

                                return Object.entries(groups).map(([label, groupPages]) => {
                                    if (groupPages.length === 0) return null;
                                    return (
                                        <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <div style={{ fontSize: '11px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', letterSpacing: '1px', padding: '0 8px' }}>
                                                {label}
                                            </div>
                                            {groupPages.map(page => {
                                                const notebook = notebooks.find(n => n.id === page.notebookId);
                                                const nColor = notebook?.color || C.primary;
                                                const date = new Date(page.updatedAt);
                                                const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                                                return (
                                                    <div key={page.id}
                                                        onClick={() => {
                                                            if (notebook) setActiveNotebook(notebook.id);
                                                            setActivePage(page.id);
                                                            setShowRecentsModal(false);
                                                            setRecentsSearchQuery('');
                                                            setShowFlashcards(false);
                                                            setShowStudyGame(false);
                                                        }}
                                                        style={{
                                                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                            padding: '10px 16px', borderRadius: '12px', background: C.surface,
                                                            border: `1px solid ${C.border}`, cursor: 'pointer', transition: 'all 0.2s ease'
                                                        }}
                                                        onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.transform = 'translateX(4px)'; }}
                                                        onMouseLeave={e => { e.currentTarget.style.background = C.surface; e.currentTarget.style.transform = 'none'; }}
                                                    >
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                            <div style={{ fontSize: '11px', color: C.textFaint, width: '35px' }}>{timeStr}</div>
                                                            <div style={{ color: nColor, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${nColor}15`, width: 32, height: 32, borderRadius: 8 }}>
                                                                <FileText size={16} />
                                                            </div>
                                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                <span style={{ fontSize: '14px', fontWeight: 600, color: C.text }}>{page.title || 'Página Sem Título'}</span>
                                                                <span style={{ fontSize: '11px', color: C.textFaint, marginTop: '2px' }}>{notebook?.title}</span>
                                                            </div>
                                                        </div>
                                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: nColor }} />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </div>
                </div>
            )}

            {showStarredModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
                    zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} onClick={() => setShowStarredModal(false)}>
                    <div style={{
                        width: '90%', maxWidth: '600px', height: '70vh',
                        background: C.bg, borderRadius: '24px', padding: '32px',
                        display: 'flex', flexDirection: 'column', gap: '24px',
                        boxShadow: '0 24px 64px rgba(0,0,0,0.3)', border: `1px solid ${C.border}`,
                    }} onClick={e => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(234, 179, 8, 0.1)', color: '#eab308', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Star size={22} fill="#eab308" strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: C.text }}>Páginas Favoritas</h2>
                                    <p style={{ fontSize: '13px', margin: 0, color: C.muted, marginTop: '2px' }}>Acesso rápido às suas páginas marcadas com estrela.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowStarredModal(false)}
                                style={{
                                    width: 36, height: 36, borderRadius: '50%', background: C.surface,
                                    border: `1px solid ${C.border}`, cursor: 'pointer', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center', color: C.text,
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.transform = 'scale(1.05)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = C.surface; e.currentTarget.style.transform = 'none'; }}
                            >
                                <X size={18} strokeWidth={2.5} />
                            </button>
                        </div>

                        {/* Search in favorites */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                            <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.textFaint }} size={16} strokeWidth={2} />
                            <input
                                type="text"
                                placeholder="Pesquisar em seus favoritos..."
                                value={starredSearchQuery}
                                onChange={e => setStarredSearchQuery(e.target.value)}
                                style={{
                                    width: '100%', background: C.surface, border: `1px solid ${C.border}`,
                                    borderRadius: '12px', padding: '12px 16px 12px 42px',
                                    fontSize: '14px', color: C.text, outline: 'none',
                                    fontFamily: 'inherit', transition: 'border-color 0.2s ease',
                                }}
                                onFocus={e => (e.currentTarget.style.borderColor = C.primary)}
                                onBlur={e => (e.currentTarget.style.borderColor = C.border)}
                            />
                        </div>

                        {/* Starred List */}
                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '12px' }} className="custom-scrollbar">
                            {(() => {
                                const starredNbs = notebooks.filter(n => n.isStarred && (
                                    n.title.toLowerCase().includes(starredSearchQuery.toLowerCase()) ||
                                    (n.tags || []).some(t => t.toLowerCase().includes(starredSearchQuery.toLowerCase()))
                                ));
                                const starredPages = pages.filter(p => p.isStarred && (
                                    p.title.toLowerCase().includes(starredSearchQuery.toLowerCase()) ||
                                    notebooks.find(n => n.id === p.notebookId)?.title.toLowerCase().includes(starredSearchQuery.toLowerCase()) ||
                                    (p.tags || []).some(t => t.toLowerCase().includes(starredSearchQuery.toLowerCase()))
                                ));

                                if (starredNbs.length === 0 && starredPages.length === 0) {
                                    return <div style={{ color: C.textFaint, textAlign: 'center', marginTop: '40px' }}>{starredSearchQuery ? 'Nenhum favorito encontrado' : 'Nenhuma página favoritada ainda'}</div>;
                                }

                                return (
                                    <>
                                        {starredNbs.map(notebook => {
                                            const IconComponent = ICON_MAP[notebook.icon || 'Book'] || Book;
                                            return (
                                                <div key={notebook.id}
                                                    onClick={() => {
                                                        setActiveNotebook(notebook.id);
                                                        setShowStarredModal(false);
                                                        setShowFlashcards(false);
                                                        setShowStudyGame(false);
                                                    }}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                        padding: '14px 16px', borderRadius: '16px', background: C.surface,
                                                        border: `1px solid ${C.border}`, cursor: 'pointer', transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                                        marginBottom: '4px'
                                                    }}
                                                    onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                                    onMouseLeave={e => { e.currentTarget.style.background = C.surface; e.currentTarget.style.transform = 'none'; }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                        <div style={{ color: notebook.color, display: 'flex', alignItems: 'center', justifyContent: 'center', background: notebook.colorBg, width: 40, height: 40, borderRadius: 12 }}>
                                                            <IconComponent size={20} />
                                                        </div>
                                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                            <span style={{ fontSize: '15px', fontWeight: 600, color: C.text }}>{notebook.title}</span>
                                                            <span style={{ fontSize: '12px', color: C.textFaint, marginTop: '2px' }}>Caderno</span>
                                                        </div>
                                                    </div>
                                                    <ChevronRight size={18} color={C.textFaint} />
                                                </div>
                                            );
                                        })}

                                        {starredPages.map(page => {
                                            const notebook = notebooks.find(n => n.id === page.notebookId);
                                            const nColor = notebook?.color || C.primary;

                                            return (
                                                <div key={page.id}
                                                    onClick={() => {
                                                        if (notebook) setActiveNotebook(notebook.id);
                                                        setActivePage(page.id);
                                                        setShowStarredModal(false);
                                                        setStarredSearchQuery('');
                                                        setShowFlashcards(false);
                                                        setShowStudyGame(false);
                                                    }}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                        padding: '14px 16px', borderRadius: '16px', background: C.surface,
                                                        border: `1px solid ${C.border}`, cursor: 'pointer', transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                                        position: 'relative', overflow: 'hidden'
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.background = C.hover;
                                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.background = C.surface;
                                                        e.currentTarget.style.transform = 'none';
                                                        e.currentTarget.style.boxShadow = 'none';
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                        <div style={{ color: '#eab308', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(234, 179, 8, 0.1)', width: 40, height: 40, borderRadius: 12 }}>
                                                            <Star size={20} fill="#eab308" />
                                                        </div>
                                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                            <span style={{ fontSize: '15px', fontWeight: 600, color: C.text }}>{page.title || 'Página Sem Título'}</span>
                                                            <span style={{ fontSize: '12px', color: C.textFaint, marginTop: '2px' }}>{notebook?.title}</span>
                                                        </div>
                                                    </div>
                                                    <ChevronRight size={18} color={C.textFaint} />
                                                </div>
                                            );
                                        })}
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}

            {settingsNotebookId && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
                    zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} onClick={() => setSettingsNotebookId(null)}>
                    <div style={{
                        width: '90%', maxWidth: '500px',
                        background: C.bg, borderRadius: '24px', padding: '32px',
                        display: 'flex', flexDirection: 'column', gap: '24px',
                        boxShadow: '0 24px 64px rgba(0,0,0,0.3)', border: `1px solid ${C.border}`,
                    }} onClick={e => e.stopPropagation()}>
                        {(() => {
                            const notebook = notebooks.find(n => n.id === settingsNotebookId);
                            if (!notebook) return null;
                            const IconComponent = ICON_MAP[notebook.icon || 'Book'] || Book;

                            return (
                                <>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                            <div style={{ width: 44, height: 44, borderRadius: 12, background: notebook.colorBg, color: notebook.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <IconComponent size={24} />
                                            </div>
                                            <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: C.text }}>Configurações do Caderno</h2>
                                        </div>
                                        <button onClick={() => setSettingsNotebookId(null)} style={{ background: 'transparent', border: 'none', color: C.textFaint, cursor: 'pointer' }}>
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        {/* Rename */}
                                        <div>
                                            <label style={{ fontSize: '12px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Título</label>
                                            <input
                                                style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: '10px', padding: '10px 14px', color: C.text, outline: 'none' }}
                                                value={notebook.title}
                                                onChange={e => updateNotebook(notebook.id, { title: e.target.value })}
                                            />
                                        </div>

                                        {/* Star / Favorite */}
                                        <div
                                            onClick={() => updateNotebook(notebook.id, { isStarred: !notebook.isStarred })}
                                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', background: C.surface, cursor: 'pointer', border: `1px solid ${C.border}` }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <Star size={18} fill={notebook.isStarred ? '#eab308' : 'none'} color={notebook.isStarred ? '#eab308' : C.textFaint} />
                                                <span style={{ fontSize: '14px', fontWeight: 600, color: C.text }}>Favoritar Caderno</span>
                                            </div>
                                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: notebook.isStarred ? '#eab308' : 'transparent' }} />
                                        </div>

                                        {/* Tags */}
                                        <div>
                                            <label style={{ fontSize: '12px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Tags</label>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                                                {(notebook.tags || []).map(tag => (
                                                    <span key={tag} style={{ background: C.primaryDim, color: C.primary, fontSize: '11px', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        {tag}
                                                        <X size={10} style={{ cursor: 'pointer' }} onClick={() => updateNotebook(notebook.id, { tags: (notebook.tags || []).filter(t => t !== tag) })} />
                                                    </span>
                                                ))}
                                            </div>
                                            <input
                                                style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: '10px', padding: '10px 14px', color: C.text, outline: 'none' }}
                                                placeholder="Adicionar tag e pressione Enter..."
                                                value={notebookTagInput}
                                                onChange={e => setNotebookTagInput(e.target.value)}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter' && notebookTagInput.trim()) {
                                                        const current = notebook.tags || [];
                                                        if (!current.includes(notebookTagInput.trim())) {
                                                            updateNotebook(notebook.id, { tags: [...current, notebookTagInput.trim()] });
                                                        }
                                                        setNotebookTagInput('');
                                                    }
                                                }}
                                            />
                                        </div>

                                        {/* Icon Picker */}
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                <label style={{ fontSize: '12px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', margin: 0 }}>Ícone do Caderno</label>
                                                <div style={{ position: 'relative', width: '160px' }}>
                                                    <Search style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: C.textFaint }} size={12} />
                                                    <input
                                                        style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: '6px', padding: '4px 8px 4px 24px', fontSize: '11px', color: C.text, outline: 'none' }}
                                                        placeholder="Buscar ícone..."
                                                        value={iconSearchQuery}
                                                        onChange={e => setIconSearchQuery(e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <div style={{ maxHeight: '220px', overflowY: 'auto', paddingRight: '4px' }} className="custom-scrollbar">
                                                {ICON_CATEGORIES.map(cat => {
                                                    const filteredIcons = cat.icons.filter(ico =>
                                                        ico.name.toLowerCase().includes(iconSearchQuery.toLowerCase()) ||
                                                        ico.id.toLowerCase().includes(iconSearchQuery.toLowerCase())
                                                    );
                                                    if (filteredIcons.length === 0) return null;

                                                    return (
                                                        <div key={cat.name} style={{ marginBottom: '16px' }}>
                                                            <div style={{ fontSize: '10px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>{cat.name}</div>
                                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: '8px' }}>
                                                                {filteredIcons.map(ico => {
                                                                    const isSelected = notebook.icon === ico.id;
                                                                    return (
                                                                        <div
                                                                            key={ico.id}
                                                                            title={ico.name}
                                                                            onClick={() => updateNotebook(notebook.id, { icon: ico.id })}
                                                                            style={{
                                                                                width: '36px', height: '36px', borderRadius: '8px',
                                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                                background: isSelected ? notebook.colorBg : C.surface,
                                                                                color: isSelected ? notebook.color : C.textFaint,
                                                                                cursor: 'pointer', transition: 'all 0.2s ease',
                                                                                border: isSelected ? `1px solid ${notebook.color}` : `1px solid ${C.border}`
                                                                            }}
                                                                            onMouseEnter={e => { if (!isSelected) e.currentTarget.style.borderColor = C.textFaint; }}
                                                                            onMouseLeave={e => { if (!isSelected) e.currentTarget.style.borderColor = C.border; }}
                                                                        >
                                                                            <ico.component size={18} />
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {iconSearchQuery && ICON_CATEGORIES.every(cat => cat.icons.filter(ico => ico.name.toLowerCase().includes(iconSearchQuery.toLowerCase()) || ico.id.toLowerCase().includes(iconSearchQuery.toLowerCase())).length === 0) && (
                                                    <div style={{ color: C.textFaint, fontSize: '12px', textAlign: 'center', padding: '20px 0' }}>Nenhum ícone encontrado</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Danger Zone */}
                                        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: `1px solid ${C.border}` }}>
                                            <button
                                                onClick={() => { if (confirm('Tem certeza que deseja excluir o caderno inteiro?')) { deleteNotebook(notebook.id); setSettingsNotebookId(null); } }}
                                                style={{ width: '100%', padding: '12px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.08)', color: C.danger, border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}
                                            >
                                                Excluir Caderno
                                            </button>
                                        </div>
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                </div>
            )}
            {settingsPageId && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
                    zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} onClick={() => setSettingsPageId(null)}>
                    <div style={{
                        width: '90%', maxWidth: '600px',
                        background: C.bg, borderRadius: '24px', padding: '32px',
                        display: 'flex', flexDirection: 'column', gap: '24px',
                        boxShadow: '0 24px 64px rgba(0,0,0,0.3)', border: `1px solid ${C.border}`,
                    }} onClick={e => e.stopPropagation()}>
                        {(() => {
                            const page = pages.find(p => p.id === settingsPageId);
                            if (!page) return null;

                            return (
                                <>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                            <div style={{ width: 44, height: 44, borderRadius: 12, background: C.primaryDim, color: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {(() => {
                                                    const HeaderIcon = ICON_MAP[page.icon || 'FileText'] || FileText;
                                                    return <HeaderIcon size={24} />;
                                                })()}
                                            </div>
                                            <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: C.text }}>Configurações da Página</h2>
                                        </div>
                                        <button onClick={() => setSettingsPageId(null)} style={{ background: 'transparent', border: 'none', color: C.textFaint, cursor: 'pointer' }}>
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        {/* Rename */}
                                        <div>
                                            <label style={{ fontSize: '12px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Título</label>
                                            <input
                                                style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: '10px', padding: '10px 14px', color: C.text, outline: 'none' }}
                                                value={page.title || ''}
                                                placeholder={`Página ${page.pageNumber}`}
                                                onChange={e => updatePage(page.id, { title: e.target.value })}
                                            />
                                        </div>

                                        {/* Star / Favorite */}
                                        <div
                                            onClick={() => updatePage(page.id, { isStarred: !page.isStarred })}
                                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', background: C.surface, cursor: 'pointer', border: `1px solid ${C.border}` }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <Star size={18} fill={page.isStarred ? '#eab308' : 'none'} color={page.isStarred ? '#eab308' : C.textFaint} />
                                                <span style={{ fontSize: '14px', fontWeight: 600, color: C.text }}>Favoritar Página</span>
                                            </div>
                                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: page.isStarred ? '#eab308' : 'transparent' }} />
                                        </div>

                                        {/* Tags */}
                                        <div>
                                            <label style={{ fontSize: '12px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Tags</label>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                                                {(page.tags || []).map(tag => (
                                                    <span key={tag} style={{ background: C.primaryDim, color: C.primary, fontSize: '11px', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        {tag}
                                                        <X size={10} style={{ cursor: 'pointer' }} onClick={() => updatePage(page.id, { tags: (page.tags || []).filter(t => t !== tag) })} />
                                                    </span>
                                                ))}
                                            </div>
                                            <input
                                                style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: '10px', padding: '10px 14px', color: C.text, outline: 'none' }}
                                                placeholder="Adicionar tag e pressione Enter..."
                                                value={pageTagInput}
                                                onChange={e => setPageTagInput(e.target.value)}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter' && pageTagInput.trim()) {
                                                        const current = page.tags || [];
                                                        if (!current.includes(pageTagInput.trim())) {
                                                            updatePage(page.id, { tags: [...current, pageTagInput.trim()] });
                                                        }
                                                        setPageTagInput('');
                                                    }
                                                }}
                                            />
                                        </div>

                                        {/* Icon Picker */}
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                <label style={{ fontSize: '12px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', margin: 0 }}>Ícone da Página</label>
                                                <div style={{ position: 'relative', width: '160px' }}>
                                                    <Search style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: C.textFaint }} size={12} />
                                                    <input
                                                        style={{ width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: '6px', padding: '4px 8px 4px 24px', fontSize: '11px', color: C.text, outline: 'none' }}
                                                        placeholder="Buscar ícone..."
                                                        value={iconSearchQuery}
                                                        onChange={e => setIconSearchQuery(e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <div style={{ maxHeight: '220px', overflowY: 'auto', paddingRight: '4px' }} className="custom-scrollbar">
                                                {ICON_CATEGORIES.map(cat => {
                                                    const filteredIcons = cat.icons.filter(ico =>
                                                        ico.name.toLowerCase().includes(iconSearchQuery.toLowerCase()) ||
                                                        ico.id.toLowerCase().includes(iconSearchQuery.toLowerCase())
                                                    );
                                                    if (filteredIcons.length === 0) return null;

                                                    return (
                                                        <div key={cat.name} style={{ marginBottom: '16px' }}>
                                                            <div style={{ fontSize: '10px', fontWeight: 700, color: C.textFaint, textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>{cat.name}</div>
                                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '8px' }}>
                                                                {filteredIcons.map(ico => {
                                                                    const isSelected = page.icon === ico.id;
                                                                    return (
                                                                        <div
                                                                            key={ico.id}
                                                                            title={ico.name}
                                                                            onClick={() => updatePage(page.id, { icon: ico.id })}
                                                                            style={{
                                                                                width: '36px', height: '36px', borderRadius: '8px',
                                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                                background: isSelected ? C.primaryDim : C.surface,
                                                                                color: isSelected ? C.primary : C.textFaint,
                                                                                cursor: 'pointer', transition: 'all 0.2s ease',
                                                                                border: isSelected ? `1px solid ${C.primary}` : `1px solid ${C.border}`
                                                                            }}
                                                                            onMouseEnter={e => { if (!isSelected) e.currentTarget.style.borderColor = C.textFaint; }}
                                                                            onMouseLeave={e => { if (!isSelected) e.currentTarget.style.borderColor = C.border; }}
                                                                        >
                                                                            <ico.component size={18} />
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {iconSearchQuery && ICON_CATEGORIES.every(cat => cat.icons.filter(ico => ico.name.toLowerCase().includes(iconSearchQuery.toLowerCase()) || ico.id.toLowerCase().includes(iconSearchQuery.toLowerCase())).length === 0) && (
                                                    <div style={{ color: C.textFaint, fontSize: '12px', textAlign: 'center', padding: '20px 0' }}>Nenhum ícone encontrado</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Danger Zone */}
                                        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: `1px solid ${C.border}` }}>
                                            <button
                                                onClick={() => { if (confirm('Excluir página permanentemente?')) { deletePage(page.id); setSettingsPageId(null); } }}
                                                style={{ width: '100%', padding: '12px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.08)', color: C.danger, border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}
                                            >
                                                Excluir Página
                                            </button>
                                        </div>
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                </div>
            )}
        </>
    );
}

/* ─────────── Sub-components ─────────── */

function SidebarIconBtn({ onClick, title, children }: { onClick: (e?: any) => void; title?: string; children: React.ReactNode }) {
    return (
        <button
            onClick={onClick} title={title}
            style={{
                width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: '6px', border: 'none', background: 'transparent',
                color: C.textFaint, cursor: 'pointer', transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.textFaint; }}
        >
            {children}
        </button>
    );
}

function ActionBtn({ onClick, icon, label }: { onClick: () => void; icon: React.ReactNode; label: string }) {
    return (
        <button
            onClick={onClick}
            style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                padding: '9px 0', fontSize: '12px', fontWeight: 500, color: C.textFaint,
                border: `1px solid ${C.border}`, borderRadius: '8px', background: 'transparent',
                cursor: 'pointer', transition: 'all 0.2s ease', fontFamily: 'inherit',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; e.currentTarget.style.borderColor = C.textFaint; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.textFaint; e.currentTarget.style.borderColor = C.border; }}
        >
            {icon} {label}
        </button>
    );
}

function QuickLink({ icon, label, count, active, onClick }: { icon: React.ReactNode; label: string; count: number; active?: boolean; onClick?: () => void }) {
    const { settings } = useAppStore();
    const base: React.CSSProperties = {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 12px', height: '40px', borderRadius: '10px',
        cursor: 'pointer', transition: 'color 0.2s ease', position: 'relative',
        background: 'transparent',
    };
    return (
        <div
            style={base}
            onClick={onClick}
            onMouseEnter={e => {
                if (!active) {
                    e.currentTarget.style.background = C.hover;
                    const textEl = e.currentTarget.querySelector('.quicklink-text') as HTMLElement;
                    if (textEl) textEl.style.color = C.text;
                }
            }}
            onMouseLeave={e => {
                if (!active) {
                    e.currentTarget.style.background = 'transparent';
                    const textEl = e.currentTarget.querySelector('.quicklink-text') as HTMLElement;
                    if (textEl) textEl.style.color = C.muted;
                }
            }}
        >
            {active && (
                <motion.div
                    layoutId={settings.fluidUI ? "activeSidebarQuickLink" : undefined}
                    initial={false}
                    transition={settings.fluidUI ? { type: 'spring', stiffness: 450, damping: 35 } : { duration: 0 }}
                    style={{
                        position: 'absolute', inset: 0,
                        background: C.primaryDim, borderLeft: `3px solid ${C.primary}`, borderRadius: '10px', zIndex: -1
                    }}
                />
            )}
            <div className="quicklink-text" style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '10px', color: active ? C.primary : C.muted, transition: 'color 0.2s ease' }}>
                {icon}
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{label}</span>
            </div>
            {count > 0 && (
                <span style={{
                    position: 'relative', zIndex: 1,
                    fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '6px',
                    background: active ? 'rgba(76,141,255,0.18)' : 'rgba(255,255,255,0.06)',
                    color: active ? C.primary : C.textFaint,
                }}>{count}</span>
            )}
        </div>
    );
}

function NotebookCard({ notebook, nbPages, isActive, isEditing, onClick, onDoubleClick, onEditChange, onEditEnd, onOpenSettings }: any) {
    const accentColor = notebook.color || C.primary;
    const accentBg = notebook.colorBg || C.primaryDim;
    const IconComponent = ICON_MAP[notebook.icon] || Book;

    return (
        <div
            className="group/nb-card"
            style={{
                width: '100%',
                minHeight: '140px',
                display: 'flex', flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '16px',
                borderRadius: '16px',
                cursor: 'pointer',
                background: C.surface,
                border: `1.5px solid ${isActive ? accentColor : C.border}`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: isActive
                    ? `0 0 0 1px ${accentColor}40, 0 8px 24px -4px ${accentColor}25`
                    : '0 1px 3px rgba(0,0,0,0.04)',
                position: 'relative',
                overflow: 'hidden',
            }}
            onClick={onClick}
            onDoubleClick={(e) => { e.stopPropagation(); onDoubleClick(); }}
            onMouseEnter={e => {
                if (!isActive) {
                    e.currentTarget.style.borderColor = `${accentColor}80`;
                    e.currentTarget.style.boxShadow = `0 0 0 1px ${accentColor}20, 0 8px 20px -4px rgba(0,0,0,0.1)`;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                }
            }}
            onMouseLeave={e => {
                if (!isActive) {
                    e.currentTarget.style.borderColor = C.border;
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
                    e.currentTarget.style.transform = 'none';
                }
            }}
        >
            {/* Diagonal Accent Gradient — top-right corner glow */}
            <div style={{
                position: 'absolute', top: '-30px', right: '-30px',
                width: '90px', height: '90px',
                borderRadius: '50%',
                background: `radial-gradient(circle, ${accentColor}20 0%, transparent 70%)`,
                pointerEvents: 'none',
                transition: 'opacity 0.3s ease',
                opacity: isActive ? 1 : 0.4,
            }} />

            {/* Bottom accent line */}
            <div style={{
                position: 'absolute', bottom: 0, left: '16px', right: '16px', height: '3px',
                borderRadius: '3px 3px 0 0',
                background: isActive
                    ? `linear-gradient(90deg, ${accentColor}, ${accentColor}60)`
                    : `linear-gradient(90deg, ${accentColor}30, transparent)`,
                transition: 'all 0.3s ease',
            }} />

            {/* Top Row: Icon + Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 2 }}>
                <div style={{
                    width: '40px', height: '40px', borderRadius: '12px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: accentBg,
                    color: accentColor,
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    boxShadow: isActive ? `0 4px 12px ${accentColor}30` : '0 2px 6px rgba(0,0,0,0.06)',
                }}>
                    <IconComponent size={20} strokeWidth={2} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {/* Star */}
                    {notebook.isStarred && (
                        <div style={{
                            width: '24px', height: '24px', borderRadius: '6px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#eab308',
                        }}>
                            <Star size={13} fill="#eab308" />
                        </div>
                    )}

                    {/* Settings Btn */}
                    <button
                        className="opacity-0 group-hover/nb-card:opacity-100 transition-opacity"
                        onClick={(e) => { e.stopPropagation(); onOpenSettings(); }}
                        style={{
                            width: '28px', height: '28px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: 'transparent', borderRadius: '8px',
                            border: 'none', color: C.muted, cursor: 'pointer',
                            transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.muted; }}
                    >
                        <MoreVertical size={15} />
                    </button>
                </div>
            </div>

            {/* Bottom Row: Title + Meta */}
            <div style={{ position: 'relative', zIndex: 2, marginTop: '12px' }}>
                {isEditing ? (
                    <input
                        autoFocus
                        style={{
                            width: '100%', background: C.bg, fontSize: '13px', fontWeight: 700,
                            color: C.text, outline: 'none', border: `1.5px solid ${accentColor}`,
                            borderRadius: '8px', padding: '6px 8px', fontFamily: 'inherit',
                            boxShadow: `0 0 0 3px ${accentColor}20`,
                        }}
                        value={notebook.title}
                        onChange={(e) => onEditChange(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') onEditEnd(); e.stopPropagation(); }}
                        onBlur={onEditEnd}
                        onClick={(e) => e.stopPropagation()}
                    />
                ) : (
                    <h4 style={{
                        fontSize: '14px', fontWeight: 700, color: C.text, margin: 0,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        lineHeight: 1.4,
                    }} title={notebook.title}>
                        {notebook.title}
                    </h4>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                    {/* Pages count pill */}
                    <span style={{
                        fontSize: '11px', fontWeight: 600, color: C.textFaint,
                        display: 'flex', alignItems: 'center', gap: '4px',
                    }}>
                        <FileText size={12} strokeWidth={2} style={{ color: accentColor, opacity: 0.7 }} />
                        {nbPages.length} {nbPages.length === 1 ? 'página' : 'páginas'}
                    </span>

                    {/* Sections count */}
                    {notebook.sections && notebook.sections.length > 0 && (
                        <span style={{
                            fontSize: '11px', fontWeight: 600, color: C.textFaint,
                            display: 'flex', alignItems: 'center', gap: '4px',
                        }}>
                            <Hash size={11} strokeWidth={2} style={{ opacity: 0.5 }} />
                            {notebook.sections.length}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

function SortableSection(props: any) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } = useSortable({ id: props.section.id });
    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
        zIndex: isDragging ? 50 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={{
                ...style,
                marginBottom: '12px', background: C.surface,
                borderRadius: '10px', padding: '6px',
                border: isDragging ? `2px solid ${C.primary}` : (isOver ? `1px solid ${C.primary}` : `1px solid ${C.border}`),
                boxShadow: isDragging ? '0 10px 20px rgba(0,0,0,0.1)' : 'none'
            }}
        >
            <SectionHeader
                {...props}
                dragHandleProps={{ ...attributes, ...listeners }}
                isDragging={isDragging}
                isOver={isOver}
            />
            {props.isExpanded && (
                <div style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
                    <SortableContext items={props.pages.map((p: any) => p.id)} strategy={verticalListSortingStrategy}>
                        {props.pages.map((page: any) => (
                            <SortablePageItem
                                key={page.id} page={page}
                                isActive={page.id === props.activePageId}
                                isEditing={props.editingPageId === page.id}
                                setEditingId={props.setEditingPageId}
                                onClick={() => { props.setActivePage(page.id); props.setShowFlashcards(false); if (props.setShowStudyGame) props.setShowStudyGame(false); }}
                                onUpdate={(updates: any) => props.updatePage(page.id, updates)}
                                onDelete={() => { if (confirm('Excluir página?')) props.deletePage(page.id); }}
                                onOpenSettings={() => props.setSettingsPageId(page.id)}
                            />
                        ))}
                    </SortableContext>
                </div>
            )}
        </div>
    );
}

function SectionHeader({
    section, isEditing, setEditingId, onUpdate, onDelete, onShowPageMenu, isExpanded, onToggle, dragHandleProps, isOver
}: {
    section: any; isEditing: boolean; setEditingId: (id: string | null) => void;
    onUpdate: (title: string) => void; onDelete: () => void; onShowPageMenu: (e: React.MouseEvent) => void;
    isExpanded: boolean; onToggle: () => void; dragHandleProps?: any; isDragging?: boolean; isOver?: boolean;
}) {
    return (
        <div
            className="group/section"
            style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '6px 8px', borderRadius: '6px',
                transition: 'all 0.2s ease',
                background: isOver ? C.hover : 'transparent',
                cursor: 'pointer'
            }}
            onClick={onToggle}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                <div {...dragHandleProps} className="opacity-0 group-hover/section:opacity-40 hover:!opacity-100 transition-opacity" style={{ cursor: 'grab', display: 'flex', alignItems: 'center' }}>
                    <GripVertical size={14} style={{ color: C.textFaint }} strokeWidth={2} />
                </div>
                {isExpanded ? <ChevronDown size={14} style={{ color: C.textFaint }} /> : <ChevronRight size={14} style={{ color: C.textFaint }} />}
                <Hash size={12} strokeWidth={2.5} style={{ color: isOver ? C.primary : C.textFaint, transition: 'color 0.2s ease', flexShrink: 0 }} />
                {isEditing ? (
                    <input
                        autoFocus
                        style={{
                            background: C.bg, fontSize: '11px', fontWeight: 600, color: C.text,
                            outline: 'none', border: `1px solid ${C.primary}`, borderRadius: '4px',
                            padding: '2px 6px', width: '100%', fontFamily: 'inherit',
                        }}
                        value={section.title}
                        onChange={(e) => onUpdate(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') setEditingId(null); e.stopPropagation(); }}
                        onBlur={() => setEditingId(null)}
                        onClick={e => e.stopPropagation()}
                    />
                ) : (
                    <span style={{ fontSize: '11px', fontWeight: 600, color: isOver ? C.primary : C.textFaint, textTransform: 'uppercase', letterSpacing: '0.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color 0.2s ease' }}>
                        {section.title}
                    </span>
                )}
            </div>
            <div className="flex items-center gap-0.5 opacity-0 group-hover/section:opacity-100 transition-opacity" style={{ flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                <SidebarIconBtn onClick={(e) => { e?.stopPropagation(); onShowPageMenu(e as any); }}><Plus size={12} /></SidebarIconBtn>
                <SidebarIconBtn onClick={(e) => { e?.stopPropagation(); setEditingId(section.id); }}><Pencil size={12} /></SidebarIconBtn>
                <SidebarIconBtn onClick={(e) => { e?.stopPropagation(); onDelete(); }}><Trash2 size={12} /></SidebarIconBtn>
            </div>
        </div>
    );
}

function SortablePageItem(props: any) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: props.page.id });
    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
        zIndex: isDragging ? 50 : 1,
    };

    return (
        <div ref={setNodeRef} style={style}>
            <PageItem {...props} onOpenSettings={props.onOpenSettings} dragHandleProps={{ ...attributes, ...listeners }} isDragging={isDragging} />
        </div>
    );
}

function PageItem({
    page, isActive, isEditing, setEditingId, onClick, onUpdate, onDelete, onOpenSettings, dragHandleProps, isDragging
}: {
    page: any; isActive: boolean; isEditing: boolean;
    setEditingId: (id: string | null) => void;
    onClick: () => void;
    onUpdate: (updates: any) => void;
    onDelete: () => void;
    onOpenSettings: () => void;
    dragHandleProps?: any;
    isDragging?: boolean;
}) {
    return (
        <div
            className="group/page"
            style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '6px 8px', height: '36px', borderRadius: '8px',
                cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative',
                background: isActive ? C.primaryDim : (isDragging ? C.surface : 'transparent'),
                borderLeft: isActive ? `3px solid ${C.primary}` : '3px solid transparent',
                border: isDragging ? `1px solid ${C.border}` : undefined,
            }}
            onClick={onClick}
            onDoubleClick={(e) => { e.stopPropagation(); setEditingId(page.id); }}
            onMouseEnter={e => { if (!isActive && !isDragging) e.currentTarget.style.background = C.hover; }}
            onMouseLeave={e => { if (!isActive && !isDragging) e.currentTarget.style.background = 'transparent'; }}
        >
            <div {...dragHandleProps} className="opacity-0 group-hover/page:opacity-40 hover:!opacity-100 transition-opacity" style={{ cursor: 'grab', display: 'flex', alignItems: 'center' }}>
                <GripVertical size={14} style={{ color: C.textFaint }} strokeWidth={2} />
            </div>

            {(() => {
                const PageIcon = ICON_MAP[page.icon || 'FileText'] || FileText;
                return <PageIcon size={14} strokeWidth={2} style={{ color: isActive ? C.primary : C.textFaint, transition: 'color 0.2s ease', flexShrink: 0 }} />;
            })()}

            {isEditing ? (
                <input
                    autoFocus
                    style={{
                        flex: 1, background: C.surface, fontSize: '13px', fontWeight: 500,
                        color: C.text, outline: 'none', border: `1px solid ${C.primary}`,
                        borderRadius: '4px', padding: '2px 6px', fontFamily: 'inherit',
                    }}
                    value={page.title || ''}
                    placeholder={`Página ${page.pageNumber}`}
                    onChange={(e) => onUpdate({ title: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') setEditingId(null); }}
                    onBlur={() => setEditingId(null)}
                />
            ) : (
                <span style={{
                    flex: 1, fontSize: '13px', fontWeight: isActive ? 600 : 400,
                    color: isActive ? C.primary : C.muted, overflow: 'hidden',
                    textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color 0.2s ease',
                }}>
                    {page.title || `Página ${page.pageNumber}`}
                </span>
            )}

            {page.isStarred && !isDragging && <Star size={12} strokeWidth={2} style={{ color: '#F59E0B', fill: '#F59E0B', flexShrink: 0 }} />}

            {!isEditing && !isDragging && (
                <div className="flex items-center gap-0.5 opacity-0 group-hover/page:opacity-100 transition-opacity" style={{ flexShrink: 0 }}>
                    <SidebarIconBtn onClick={(e: any) => { if (e) e.stopPropagation(); onDelete(); }}><Trash2 size={14} /></SidebarIconBtn>
                    <SidebarIconBtn onClick={(e: any) => { if (e) e.stopPropagation(); onOpenSettings(); }}><MoreVertical size={14} /></SidebarIconBtn>
                </div>
            )}
        </div>
    );
}
