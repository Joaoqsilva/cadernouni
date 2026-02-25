import React, { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Type, Palette, Layout, Settings2, Eye, Keyboard, RotateCcw,
    Sun, Moon, MoonStar, CloudSnow, Hexagon, Coffee, CloudLightning,
    Terminal, Aperture, Box, Droplet, Ghost
} from 'lucide-react';
import type { EditorFont, AccentColor, PageStyle } from '@/types';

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
};

/* ─── Font options ─── */
const FONT_OPTIONS: { value: EditorFont; label: string; family: string; preview: string }[] = [
    { value: 'caveat', label: 'Caveat', family: "'Caveat', cursive", preview: 'Manuscrito elegante' },
    { value: 'inter', label: 'Inter', family: "'Inter', sans-serif", preview: 'Moderno e limpo' },
    { value: 'merriweather', label: 'Merriweather', family: "'Merriweather', serif", preview: 'Clássico e legível' },
    { value: 'lora', label: 'Lora', family: "'Lora', serif", preview: 'Elegante serifado' },
    { value: 'source-serif', label: 'Source Serif', family: "'Source Serif 4', serif", preview: 'Acadêmico profissional' },
    { value: 'roboto-mono', label: 'Roboto Mono', family: "'Roboto Mono', monospace", preview: 'Código e técnico' },
    { value: 'jetbrains', label: 'JetBrains Mono', family: "'JetBrains Mono', monospace", preview: 'Programação nítida' },
];

/* ─── Accent colors ─── */
const ACCENT_OPTIONS: { value: AccentColor; color: string; label: string }[] = [
    { value: 'blue', color: '#4C8DFF', label: 'Azul' },
    { value: 'purple', color: '#A78BFA', label: 'Roxo' },
    { value: 'green', color: '#34D399', label: 'Verde' },
    { value: 'orange', color: '#FB923C', label: 'Laranja' },
    { value: 'pink', color: '#F472B6', label: 'Rosa' },
    { value: 'cyan', color: '#22D3EE', label: 'Ciano' },
    { value: 'red', color: '#F87171', label: 'Vermelho' },
    { value: 'yellow', color: '#FBBF24', label: 'Amarelo' },
];

/* ─── Page style options ─── */
const PAGE_STYLE_OPTIONS: { value: PageStyle; label: string; icon: string }[] = [
    { value: 'lined', label: 'Pautado', icon: '📝' },
    { value: 'grid', label: 'Quadriculado', icon: '📐' },
    { value: 'dotted', label: 'Pontilhado', icon: '⚬' },
    { value: 'blank', label: 'Em branco', icon: '📄' },
];

/* ─── Settings tabs ─── */
type SettingsTab = 'typography' | 'theme' | 'editor' | 'general';

const TABS: { value: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { value: 'typography', label: 'Tipografia', icon: <Type size={16} /> },
    { value: 'theme', label: 'Cores & Tema', icon: <Palette size={16} /> },
    { value: 'editor', label: 'Editor', icon: <Layout size={16} /> },
    { value: 'general', label: 'Geral', icon: <Settings2 size={16} /> },
];

/* ─── Helper: section header ─── */
function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div style={{
            fontSize: 11, fontWeight: 600, color: C.faint,
            textTransform: 'uppercase', letterSpacing: '1px',
            marginBottom: 12, marginTop: 8,
        }}>
            {children}
        </div>
    );
}

/* ─── Helper: toggle switch ─── */
function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
    const { settings } = useAppStore();
    return (
        <div
            style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 0', borderBottom: `1px solid ${C.border}`,
            }}
        >
            <div>
                <div style={{ fontSize: 14, color: C.text, fontWeight: 500 }}>{label}</div>
                {description && <div style={{ fontSize: 12, color: C.faint, marginTop: 2 }}>{description}</div>}
            </div>
            <button
                onClick={() => onChange(!checked)}
                style={{
                    width: 44, height: 24, borderRadius: 12, border: 'none',
                    background: checked ? C.primary : C.hover,
                    position: 'relative', cursor: 'pointer',
                    transition: 'background 0.2s ease', padding: 0, flexShrink: 0,
                }}
            >
                <motion.div style={{
                    width: 18, height: 18, borderRadius: '50%',
                    background: '#fff', position: 'absolute',
                    top: 3,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                }}
                    initial={false}
                    animate={{ left: checked ? 23 : 3 }}
                    transition={settings.fluidUI ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0.15, ease: 'easeInOut' }}
                />
            </button>
        </div>
    );
}

/* ─── Helper: slider ─── */
function Slider({ value, min, max, step, label, suffix, onChange }: {
    value: number; min: number; max: number; step: number;
    label: string; suffix: string; onChange: (v: number) => void;
}) {
    return (
        <div style={{ padding: '12px 0', borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 14, color: C.text, fontWeight: 500 }}>{label}</span>
                <span style={{ fontSize: 13, color: C.primary, fontWeight: 600 }}>{value}{suffix}</span>
            </div>
            <input
                type="range" min={min} max={max} step={step} value={value}
                onChange={e => onChange(Number(e.target.value))}
                style={{
                    width: '100%', height: 4, borderRadius: 2,
                    appearance: 'none', background: C.hover, outline: 'none',
                    cursor: 'pointer', accentColor: C.primary,
                }}
            />
        </div>
    );
}

export function SettingsModal() {
    const { showSettings, setShowSettings, settings, updateSettings, theme, setTheme } = useAppStore();
    const [activeTab, setActiveTab] = useState<SettingsTab>('typography');

    const resetSettings = () => {
        updateSettings({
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
        });
    };

    return (
        <AnimatePresence>
            {showSettings && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    style={{
                        position: 'fixed', inset: 0,
                        background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1000, padding: 24,
                    }}
                    onClick={() => setShowSettings(false)}
                >
                    <motion.div
                        onClick={e => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.95, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 15 }}
                        transition={settings.fluidUI ? { type: 'spring', stiffness: 400, damping: 30 } : { duration: 0.2, ease: "easeOut" }}
                        style={{
                            background: C.surface, borderRadius: 16,
                            boxShadow: '0 24px 80px rgba(0,0,0,0.4), 0 0 0 1px ' + C.border,
                            width: '100%', maxWidth: 952, height: 840, maxHeight: '90vh',
                            display: 'flex', flexDirection: 'column', overflow: 'hidden',
                            fontFamily: "'Inter', system-ui, sans-serif",
                        }}
                    >
                        {/* ── Header ── */}
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '20px 24px', borderBottom: `1px solid ${C.border}`,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <Settings2 size={20} style={{ color: C.primary }} />
                                <h2 style={{ fontSize: 18, fontWeight: 700, color: C.text, margin: 0 }}>Configurações</h2>
                            </div>
                            <button
                                onClick={() => setShowSettings(false)}
                                style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    width: 34, height: 34, borderRadius: 8, border: 'none',
                                    background: 'transparent', color: C.muted, cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.muted; }}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* ── Body ── */}
                        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                            {/* Tab sidebar */}
                            <div style={{
                                width: 250, borderRight: `1px solid ${C.border}`,
                                padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4,
                                background: C.bg, flexShrink: 0,
                            }}>
                                {TABS.map(tab => {
                                    const isActive = activeTab === tab.value;
                                    return (
                                        <button
                                            key={tab.value}
                                            onClick={() => setActiveTab(tab.value)}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: 10,
                                                padding: '10px 14px', borderRadius: 8, border: 'none',
                                                fontSize: 13, fontWeight: isActive ? 600 : 400,
                                                fontFamily: 'inherit', cursor: 'pointer',
                                                transition: 'color 0.2s ease',
                                                background: 'transparent',
                                                color: isActive ? C.primary : C.muted,
                                                position: 'relative',
                                                zIndex: 1
                                            }}
                                            onMouseEnter={e => {
                                                if (!isActive) { e.currentTarget.style.color = C.text; }
                                            }}
                                            onMouseLeave={e => {
                                                if (!isActive) { e.currentTarget.style.color = C.muted; }
                                            }}
                                        >
                                            {isActive && (
                                                <motion.div
                                                    layoutId={settings.fluidUI ? "activeSettingsTab" : undefined}
                                                    initial={false}
                                                    transition={settings.fluidUI ? { type: 'spring', stiffness: 450, damping: 35 } : { duration: 0 }}
                                                    style={{
                                                        position: 'absolute', inset: 0,
                                                        background: C.primaryDim, borderRadius: 8, zIndex: -1
                                                    }}
                                                />
                                            )}
                                            <span style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 10 }}>
                                                {tab.icon}
                                                {tab.label}
                                            </span>
                                        </button>
                                    );
                                })}

                                {/* Reset */}
                                <div style={{ flex: 1 }} />
                                <button
                                    onClick={resetSettings}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 8,
                                        padding: '10px 14px', borderRadius: 8, border: 'none',
                                        fontSize: 12, fontFamily: 'inherit', cursor: 'pointer',
                                        color: C.danger, background: 'transparent',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.1)')}
                                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                                >
                                    <RotateCcw size={14} />
                                    Resetar tudo
                                </button>
                            </div>

                            {/* Tab content */}
                            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
                                {/* ── Typography ── */}
                                {activeTab === 'typography' && (
                                    <div>
                                        <SectionLabel>Fonte do editor</SectionLabel>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                            {FONT_OPTIONS.map(font => (
                                                <button
                                                    key={font.value}
                                                    onClick={() => updateSettings({ editorFont: font.value })}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: 14,
                                                        padding: '12px 16px', borderRadius: 10, border: 'none',
                                                        cursor: 'pointer', transition: 'all 0.2s ease',
                                                        fontFamily: 'inherit', textAlign: 'left',
                                                        background: settings.editorFont === font.value ? C.primaryDim : 'transparent',
                                                        boxShadow: settings.editorFont === font.value ? `inset 0 0 0 1px ${C.primary}` : 'none',
                                                    }}
                                                    onMouseEnter={e => { if (settings.editorFont !== font.value) e.currentTarget.style.background = C.hover; }}
                                                    onMouseLeave={e => { if (settings.editorFont !== font.value) e.currentTarget.style.background = 'transparent'; }}
                                                >
                                                    <div style={{
                                                        width: 44, height: 44, borderRadius: 10,
                                                        background: settings.editorFont === font.value ? C.primary : C.hover,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        color: settings.editorFont === font.value ? '#fff' : C.muted,
                                                        fontFamily: font.family, fontSize: 18, fontWeight: 600,
                                                        flexShrink: 0, transition: 'all 0.2s ease',
                                                    }}>
                                                        Aa
                                                    </div>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{
                                                            fontSize: 14, fontWeight: 600,
                                                            color: settings.editorFont === font.value ? C.text : C.muted,
                                                            fontFamily: font.family,
                                                        }}>{font.label}</div>
                                                        <div style={{
                                                            fontSize: 12, color: C.faint, marginTop: 2,
                                                            fontFamily: font.family,
                                                        }}>{font.preview}</div>
                                                    </div>
                                                    {settings.editorFont === font.value && (
                                                        <div style={{
                                                            width: 8, height: 8, borderRadius: '50%',
                                                            background: C.primary, flexShrink: 0,
                                                        }} />
                                                    )}
                                                </button>
                                            ))}
                                        </div>

                                        <div style={{ marginTop: 20 }}>
                                            <SectionLabel>Tamanho da fonte</SectionLabel>
                                            <Slider
                                                value={settings.editorFontSize}
                                                min={14} max={28} step={1}
                                                label="Tamanho" suffix="px"
                                                onChange={v => updateSettings({ editorFontSize: v })}
                                            />
                                        </div>

                                        <div style={{ marginTop: 12 }}>
                                            <SectionLabel>Espaçamento entre linhas</SectionLabel>
                                            <Slider
                                                value={settings.lineSpacing}
                                                min={24} max={44} step={2}
                                                label="Altura da linha" suffix="px"
                                                onChange={v => updateSettings({ lineSpacing: v })}
                                            />
                                        </div>

                                        {/* Preview */}
                                        <div style={{ marginTop: 20 }}>
                                            <SectionLabel>Pré-visualização</SectionLabel>
                                            <div style={{
                                                background: '#f8f4ec', borderRadius: 10, padding: 20,
                                                border: `1px solid ${C.border}`,
                                                fontFamily: FONT_OPTIONS.find(f => f.value === settings.editorFont)?.family || "'Caveat', cursive",
                                                fontSize: `${settings.editorFontSize}px`,
                                                lineHeight: `${settings.lineSpacing}px`,
                                                color: '#3a2e24',
                                                backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent ${settings.lineSpacing - 1}px, #c8ddf0 ${settings.lineSpacing - 1}px, #c8ddf0 ${settings.lineSpacing}px)`,
                                            }}>
                                                A rápida raposa marrom salta<br />
                                                sobre o cão preguiçoso 🦊<br />
                                                ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />
                                                0123456789
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* ── Theme ── */}
                                {activeTab === 'theme' && (
                                    <div>
                                        <SectionLabel>Modo de cor</SectionLabel>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
                                            {([
                                                { id: 'snow', icon: <CloudSnow size={24} strokeWidth={2} />, label: 'Neve', desc: 'Escala: Branco Absoluto' },
                                                { id: 'pearl', icon: <Droplet size={24} strokeWidth={2} />, label: 'Pérola', desc: 'Escala: Off-White' },
                                                { id: 'light', icon: <Sun size={24} strokeWidth={2} />, label: 'Luz', desc: 'Escala: Papel Quente' },
                                                { id: 'silver', icon: <Hexagon size={24} strokeWidth={2} />, label: 'Prata', desc: 'Escala: Cinza Claro' },
                                                { id: 'nord', icon: <CloudLightning size={24} strokeWidth={2} />, label: 'Nord', desc: 'Escala: Gelo Azul' },
                                                { id: 'graphite', icon: <Box size={24} strokeWidth={2} />, label: 'Grafite', desc: 'Escala: Chumbo Escuro' },
                                                { id: 'dark', icon: <Moon size={24} strokeWidth={2} />, label: 'Noite', desc: 'Escala: Cinza Fosco' },
                                                { id: 'midnight', icon: <MoonStar size={24} strokeWidth={2} />, label: 'Meia-noite', desc: 'Escala: Azul Profundo' },
                                                { id: 'obsidian', icon: <Aperture size={24} strokeWidth={2} />, label: 'Obsidiana', desc: 'Escala: Ônix Denso' },
                                                { id: 'oled', icon: <Terminal size={24} strokeWidth={2} />, label: 'OLED', desc: 'Escala: Preto Absoluto' }
                                            ] as const).map(mode => (
                                                <button
                                                    key={mode.id}
                                                    onClick={() => { if (theme !== mode.id) setTheme(mode.id as any); }}
                                                    style={{
                                                        padding: '16px', borderRadius: 12,
                                                        border: theme === mode.id ? `2px solid ${C.primary}` : `1px solid ${C.border}`,
                                                        cursor: 'pointer', transition: 'all 0.2s ease',
                                                        background: theme === mode.id ? C.primaryDim : 'transparent',
                                                        fontFamily: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center'
                                                    }}
                                                    onMouseEnter={e => { if (theme !== mode.id) e.currentTarget.style.background = C.hover; }}
                                                    onMouseLeave={e => { if (theme !== mode.id) e.currentTarget.style.background = 'transparent'; }}
                                                >
                                                    <div style={{ fontSize: 24, marginBottom: 8 }}>
                                                        {mode.icon}
                                                    </div>
                                                    <div style={{ fontSize: 13, fontWeight: 600, color: theme === mode.id ? C.text : C.muted }}>
                                                        {mode.label}
                                                    </div>
                                                    <div style={{ fontSize: 10, color: C.faint, marginTop: 4, textAlign: 'center' }}>
                                                        {mode.desc}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>

                                        <SectionLabel>Cor de destaque</SectionLabel>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                                            {ACCENT_OPTIONS.map(opt => (
                                                <button
                                                    key={opt.value}
                                                    onClick={() => updateSettings({ accentColor: opt.value })}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: 10,
                                                        padding: '10px 12px', borderRadius: 10,
                                                        border: settings.accentColor === opt.value ? `2px solid ${opt.color}` : `1px solid ${C.border}`,
                                                        cursor: 'pointer', transition: 'all 0.2s ease',
                                                        background: settings.accentColor === opt.value ? `${opt.color}15` : 'transparent',
                                                        fontFamily: 'inherit',
                                                    }}
                                                    onMouseEnter={e => { if (settings.accentColor !== opt.value) e.currentTarget.style.background = C.hover; }}
                                                    onMouseLeave={e => { if (settings.accentColor !== opt.value) e.currentTarget.style.background = 'transparent'; }}
                                                >
                                                    <div style={{
                                                        width: 20, height: 20, borderRadius: '50%',
                                                        background: opt.color, flexShrink: 0,
                                                        boxShadow: settings.accentColor === opt.value ? `0 0 0 3px ${opt.color}30` : 'none',
                                                    }} />
                                                    <span style={{ fontSize: 12, fontWeight: 500, color: settings.accentColor === opt.value ? C.text : C.muted }}>
                                                        {opt.label}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* ── Editor ── */}
                                {activeTab === 'editor' && (
                                    <div>
                                        <SectionLabel>Estilo da página</SectionLabel>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 24 }}>
                                            {PAGE_STYLE_OPTIONS.map(ps => (
                                                <button
                                                    key={ps.value}
                                                    onClick={() => updateSettings({ pageStyle: ps.value })}
                                                    style={{
                                                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                        padding: '16px 12px', borderRadius: 10,
                                                        border: settings.pageStyle === ps.value ? `2px solid ${C.primary}` : `1px solid ${C.border}`,
                                                        cursor: 'pointer', transition: 'all 0.2s ease',
                                                        background: settings.pageStyle === ps.value ? C.primaryDim : 'transparent',
                                                        fontFamily: 'inherit', gap: 6,
                                                    }}
                                                    onMouseEnter={e => { if (settings.pageStyle !== ps.value) e.currentTarget.style.background = C.hover; }}
                                                    onMouseLeave={e => { if (settings.pageStyle !== ps.value) e.currentTarget.style.background = 'transparent'; }}
                                                >
                                                    <span style={{ fontSize: 24 }}>{ps.icon}</span>
                                                    <span style={{
                                                        fontSize: 12, fontWeight: 500,
                                                        color: settings.pageStyle === ps.value ? C.text : C.muted,
                                                    }}>{ps.label}</span>
                                                </button>
                                            ))}
                                        </div>

                                        <SectionLabel>Opções do editor</SectionLabel>
                                        <Toggle
                                            checked={settings.spellCheck}
                                            onChange={v => updateSettings({ spellCheck: v })}
                                            label="Verificação ortográfica"
                                            description="Sublinhar erros de digitação"
                                        />
                                        <Toggle
                                            checked={settings.showLineNumbers}
                                            onChange={v => updateSettings({ showLineNumbers: v })}
                                            label="Número das linhas"
                                            description="Mostrar numeração das linhas na lateral"
                                        />
                                        <Toggle
                                            checked={settings.autoSave}
                                            onChange={v => updateSettings({ autoSave: v })}
                                            label="Salvamento automático"
                                            description="Salvar automaticamente ao digitar"
                                        />
                                        <Toggle
                                            checked={settings.darkPaper}
                                            onChange={v => updateSettings({ darkPaper: v })}
                                            label="Caderno Preto"
                                            description="Usar papel preto com texto branco no editor"
                                        />
                                        {settings.pageStyle === 'grid' && (
                                            <Toggle
                                                checked={settings.gridSnap || false}
                                                onChange={v => updateSettings({ gridSnap: v })}
                                                label="Alinhar ao Quadriculado"
                                                description="Escrever exatamente dentro dos quadradinhos"
                                            />
                                        )}
                                    </div>
                                )}

                                {/* ── General ── */}
                                {activeTab === 'general' && (
                                    <div>
                                        <SectionLabel>Acessibilidade</SectionLabel>
                                        <Toggle
                                            checked={settings.reducedMotion}
                                            onChange={v => updateSettings({ reducedMotion: v })}
                                            label="Reduzir animações"
                                            description="Menos transições e efeitos visuais"
                                        />
                                        <Toggle
                                            checked={settings.fluidUI || false}
                                            onChange={v => updateSettings({ fluidUI: v })}
                                            label="Ativar Fluidez 120Hz (Nível Apple)"
                                            description="Habilita física de mola avançada e animações super responsivas (Pode causar travamentos em PCs antigos)"
                                        />
                                        <Toggle
                                            checked={settings.disableFlashcardsCeleb}
                                            onChange={v => updateSettings({ disableFlashcardsCeleb: v })}
                                            label="Desativar comemoração"
                                            description="Ocultar efeitos visuais ao acertar flashcards"
                                        />
                                        <Toggle
                                            checked={settings.devMode || false}
                                            onChange={v => updateSettings({ devMode: v })}
                                            label="Modo Desenvolvedor"
                                            description="Habilitar ferramentas avançadas para debug e manutenção"
                                        />

                                        <div style={{ marginTop: 24 }}>
                                            <SectionLabel>Controle de Mídia</SectionLabel>
                                            <Toggle
                                                checked={settings.autoPlayFrontAudio !== false}
                                                onChange={v => updateSettings({ autoPlayFrontAudio: v })}
                                                label="Reproduzir áudio da pergunta"
                                                description="Tocar áudio da frente automaticamente ao mostrar o card"
                                            />
                                            <Toggle
                                                checked={settings.autoPlayBackAudio !== false}
                                                onChange={v => updateSettings({ autoPlayBackAudio: v })}
                                                label="Reproduzir áudio da resposta"
                                                description="Tocar áudio do verso automaticamente ao revelar a resposta"
                                            />
                                            <div style={{ marginTop: 16 }}>
                                                <Slider
                                                    value={Math.round((settings.flashcardsVolume ?? 0.6) * 100)}
                                                    min={0} max={100} step={1}
                                                    label="Volume dos flashcards" suffix="%"
                                                    onChange={v => updateSettings({ flashcardsVolume: v / 100 })}
                                                />
                                            </div>
                                        </div>

                                        <div style={{ marginTop: 24 }}>
                                            <SectionLabel>Atalhos de teclado</SectionLabel>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                {[
                                                    { keys: 'Ctrl + K', desc: 'Busca global' },
                                                    { keys: 'Ctrl + D', desc: 'Alternar escr./des.' },
                                                    { keys: 'Ctrl + ←/→', desc: 'Navegar páginas' },
                                                    { keys: 'Ctrl + Z', desc: 'Desfazer' },
                                                    { keys: 'Ctrl + Shift + Z', desc: 'Refazer' },
                                                    { keys: 'Ctrl + Scroll', desc: 'Zoom' },
                                                ].map(shortcut => (
                                                    <div key={shortcut.keys} style={{
                                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                        padding: '8px 0', borderBottom: `1px solid ${C.border}`,
                                                    }}>
                                                        <span style={{ fontSize: 13, color: C.muted }}>{shortcut.desc}</span>
                                                        <kbd style={{
                                                            padding: '3px 8px', borderRadius: 6, fontSize: 11,
                                                            background: C.hover, color: C.text, fontFamily: "'Inter', monospace",
                                                            border: `1px solid ${C.border}`,
                                                        }}>{shortcut.keys}</kbd>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div style={{ marginTop: 24 }}>
                                            <SectionLabel>Sobre</SectionLabel>
                                            <div style={{
                                                padding: '16px', borderRadius: 10,
                                                background: C.bg, border: `1px solid ${C.border}`,
                                            }}>
                                                <div style={{ fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 4 }}>
                                                    📓 CadernoUni
                                                </div>
                                                <div style={{ fontSize: 12, color: C.faint, lineHeight: 1.6 }}>
                                                    Caderno digital universitário com visual realista.<br />
                                                    Organize suas anotações de forma eficiente.<br />
                                                    Versão 1.0.0
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
