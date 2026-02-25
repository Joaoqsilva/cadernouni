import React, { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft, ChevronRight, Pencil, PenTool, Eraser, Highlighter,
    Star, Tag, Image, Mic, Type, Undo2, Redo2, ZoomIn, ZoomOut,
    Minus, Bold, Italic, Book, FileText
} from 'lucide-react';
import { NOTEBOOK_COLORS, DRAWING_COLORS, PEN_SIZES, TAG_TYPES } from '@/lib/utils';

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

const iconBtn = (color: string, w = 34, h = 34): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: w, height: h, borderRadius: 8, border: 'none',
    background: 'transparent', color, cursor: 'pointer',
    transition: 'all 0.2s ease', padding: 0, flexShrink: 0,
});

export function BottomToolbar() {
    const {
        activeNotebookId, activePageId, pages,
        currentPageIndex, nextPage, prevPage, getNotebookPages,
        editorMode, setEditorMode,
        drawingTool, setDrawingTool,
        drawingColor, setDrawingColor,
        penSize, setPenSize,
        updatePage, undo, redo,
        zoom, setZoom,
        settings, updateSettings
    } = useAppStore();

    const [showColorPicker, setShowColorPicker] = useState(false);
    const [showPenSize, setShowPenSize] = useState(false);
    const [showTags, setShowTags] = useState(false);

    const notebookPages = activeNotebookId ? getNotebookPages(activeNotebookId) : [];
    const activePage = pages.find(p => p.id === activePageId);

    if (!activeNotebookId || !activePage) return null;

    const toggleStar = () => {
        updatePage(activePage.id, { isStarred: !activePage.isStarred });
    };

    const toggleTag = (tag: string) => {
        const tags = activePage.tags.includes(tag)
            ? activePage.tags.filter((t: string) => t !== tag)
            : [...activePage.tags, tag];
        updatePage(activePage.id, { tags });
    };

    const Divider = () => <div style={{ width: 1, height: 20, background: C.border, flexShrink: 0 }} />;

    return (
        <div
            style={{
                flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8,
                padding: '0 20px', height: 48, position: 'relative', zIndex: 40,
                background: C.bg, borderTop: `1px solid ${C.border}`,
                fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
            }}
        >
            {/* Page navigation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                    onClick={prevPage} disabled={currentPageIndex <= 0}
                    style={{ ...iconBtn(C.muted, 28, 28), opacity: currentPageIndex <= 0 ? 0.2 : 1 }}
                    onMouseEnter={e => { if (currentPageIndex > 0) { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; } }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.muted; }}
                >
                    <ChevronLeft size={16} />
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <input
                        type="number"
                        value={currentPageIndex + 1}
                        min={1}
                        max={notebookPages.length}
                        onChange={(e) => {
                            const val = parseInt(e.target.value);
                            if (!isNaN(val) && val >= 1 && val <= notebookPages.length) {
                                useAppStore.getState().setCurrentPageIndex(val - 1);
                            }
                        }}
                        style={{
                            width: 32, height: 20, padding: '0 2px', border: `1px solid ${C.border}`,
                            background: C.surface, color: C.text, borderRadius: 4, textAlign: 'center',
                            fontSize: 10, fontWeight: 600, outline: 'none'
                        }}
                    />
                    <span style={{ fontSize: 10, fontWeight: 500, color: C.faint }}>
                        / {notebookPages.length}
                    </span>
                </div>
                <button
                    onClick={nextPage}
                    style={iconBtn(C.muted, 28, 28)}
                    onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.muted; }}
                >
                    <ChevronRight size={16} />
                </button>
            </div>

            <Divider />

            {/* View mode toggle */}
            <div style={{ display: 'flex', alignItems: 'center', borderRadius: 8, padding: 2, background: C.surface, border: `1px solid ${C.border}`, position: 'relative' }}>
                <button
                    onClick={() => updateSettings({ pageViewMode: 'single' })}
                    title="1 Página"
                    style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: 28, height: 28, borderRadius: 6,
                        border: 'none', cursor: 'pointer', transition: 'color 0.2s ease',
                        background: 'transparent',
                        color: settings.pageViewMode !== 'dual' ? C.text : C.faint,
                        position: 'relative', zIndex: 1
                    }}
                >
                    {settings.pageViewMode !== 'dual' && (
                        <motion.div
                            layoutId={settings.fluidUI ? "activeViewMode" : undefined}
                            transition={settings.fluidUI ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0 }}
                            style={{ position: 'absolute', inset: 0, background: C.hover, borderRadius: 6, zIndex: -1 }}
                        />
                    )}
                    <FileText size={14} />
                </button>
                <button
                    onClick={() => updateSettings({ pageViewMode: 'dual' })}
                    title="2 Páginas"
                    style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: 28, height: 28, borderRadius: 6,
                        border: 'none', cursor: 'pointer', transition: 'color 0.2s ease',
                        background: 'transparent',
                        color: settings.pageViewMode === 'dual' ? C.text : C.faint,
                        position: 'relative', zIndex: 1
                    }}
                >
                    {settings.pageViewMode === 'dual' && (
                        <motion.div
                            layoutId={settings.fluidUI ? "activeViewMode" : undefined}
                            transition={settings.fluidUI ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0 }}
                            style={{ position: 'absolute', inset: 0, background: C.hover, borderRadius: 6, zIndex: -1 }}
                        />
                    )}
                    <Book size={14} />
                </button>
            </div>

            <Divider />

            {/* Mode toggle */}
            <div style={{ display: 'flex', alignItems: 'center', borderRadius: 8, padding: 2, background: C.surface, border: `1px solid ${C.border}`, position: 'relative' }}>
                <button
                    onClick={() => setEditorMode('write')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '4px 12px', borderRadius: 6, fontSize: 11, fontWeight: 500,
                        border: 'none', cursor: 'pointer', transition: 'color 0.2s ease',
                        fontFamily: 'inherit',
                        background: 'transparent',
                        color: editorMode === 'write' ? C.text : C.faint,
                        position: 'relative', zIndex: 1
                    }}
                >
                    {editorMode === 'write' && (
                        <motion.div
                            layoutId={settings.fluidUI ? "activeEditorMode" : undefined}
                            transition={settings.fluidUI ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0 }}
                            style={{ position: 'absolute', inset: 0, background: C.hover, borderRadius: 6, zIndex: -1 }}
                        />
                    )}
                    <Type size={13} /> Texto
                </button>
                <button
                    onClick={() => setEditorMode('draw')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '4px 12px', borderRadius: 6, fontSize: 11, fontWeight: 500,
                        border: 'none', cursor: 'pointer', transition: 'color 0.2s ease',
                        fontFamily: 'inherit',
                        background: 'transparent',
                        color: editorMode === 'draw' ? C.text : C.faint,
                        position: 'relative', zIndex: 1
                    }}
                >
                    {editorMode === 'draw' && (
                        <motion.div
                            layoutId={settings.fluidUI ? "activeEditorMode" : undefined}
                            transition={settings.fluidUI ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0 }}
                            style={{ position: 'absolute', inset: 0, background: C.hover, borderRadius: 6, zIndex: -1 }}
                        />
                    )}
                    <PenTool size={13} /> Desenho
                </button>
            </div>

            {/* Drawing tools */}
            {
                editorMode === 'draw' && (
                    <>
                        <Divider />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            {[
                                { tool: 'pen' as const, icon: <PenTool size={14} />, label: 'Caneta' },
                                { tool: 'highlighter' as const, icon: <Highlighter size={14} />, label: 'Marca-texto' },
                                { tool: 'eraser' as const, icon: <Eraser size={14} />, label: 'Borracha' },
                            ].map(({ tool, icon, label }) => (
                                <button
                                    key={tool}
                                    onClick={() => setDrawingTool(tool)}
                                    title={label}
                                    style={{
                                        ...iconBtn(drawingTool === tool ? C.primary : C.faint, 30, 30),
                                        background: drawingTool === tool ? C.primaryDim : 'transparent',
                                    }}
                                    onMouseEnter={e => { if (drawingTool !== tool) { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; } }}
                                    onMouseLeave={e => { if (drawingTool !== tool) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.faint; } }}
                                >
                                    {icon}
                                </button>
                            ))}
                        </div>

                        {/* Color picker */}
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => setShowColorPicker(!showColorPicker)}
                                style={{
                                    width: 20, height: 20, borderRadius: '50%',
                                    border: `2px solid ${C.border}`, background: drawingColor,
                                    cursor: 'pointer', transition: 'transform 0.2s ease', padding: 0,
                                }}
                                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.15)')}
                                onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                            />
                            <AnimatePresence>
                                {showColorPicker && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9, y: 10, x: '-50%' }}
                                        animate={{ opacity: 1, scale: 1, y: 0, x: '-50%' }}
                                        exit={{ opacity: 0, scale: 0.9, y: 10, x: '-50%' }}
                                        transition={settings.fluidUI ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0.15 }}
                                        style={{
                                            position: 'absolute', bottom: '100%', marginBottom: 8, left: '50%',
                                            display: 'flex', gap: 6, padding: 10, borderRadius: 12,
                                            background: C.surface, border: `1px solid ${C.border}`,
                                            boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
                                            zIndex: 100
                                        }}
                                    >
                                        {DRAWING_COLORS.map(color => (
                                            <button
                                                key={color}
                                                onClick={() => { setDrawingColor(color); setShowColorPicker(false); }}
                                                style={{
                                                    width: 20, height: 20, borderRadius: '50%', border: 'none',
                                                    background: color, cursor: 'pointer', padding: 0,
                                                    transition: 'transform 0.2s ease',
                                                    boxShadow: drawingColor === color ? `0 0 0 2px ${C.primary}` : 'none',
                                                }}
                                                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.25)')}
                                                onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                                            />
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Pen size */}
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => setShowPenSize(!showPenSize)}
                                style={iconBtn(C.faint, 28, 28)}
                                onMouseEnter={e => { e.currentTarget.style.background = C.hover; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                            >
                                <div style={{ width: Math.max(4, penSize * 2), height: Math.max(4, penSize * 2), borderRadius: '50%', background: 'currentColor' }} />
                            </button>
                            <AnimatePresence>
                                {showPenSize && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9, y: 10, x: '-50%' }}
                                        animate={{ opacity: 1, scale: 1, y: 0, x: '-50%' }}
                                        exit={{ opacity: 0, scale: 0.9, y: 10, x: '-50%' }}
                                        transition={settings.fluidUI ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0.15 }}
                                        style={{
                                            position: 'absolute', bottom: '100%', marginBottom: 8, left: '50%',
                                            display: 'flex', gap: 8, padding: 10, borderRadius: 12,
                                            background: C.surface, border: `1px solid ${C.border}`,
                                            boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
                                            zIndex: 100
                                        }}
                                    >
                                        {PEN_SIZES.map(s => (
                                            <button
                                                key={s.value}
                                                onClick={() => { setPenSize(s.value); setShowPenSize(false); }}
                                                title={s.name}
                                                style={{
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    width: 28, height: 28, borderRadius: 8, border: 'none',
                                                    background: penSize === s.value ? C.hover : 'transparent',
                                                    cursor: 'pointer', transition: 'all 0.2s ease', padding: 0,
                                                }}
                                                onMouseEnter={e => { if (penSize !== s.value) e.currentTarget.style.background = C.hover; }}
                                                onMouseLeave={e => { if (penSize !== s.value) e.currentTarget.style.background = 'transparent'; }}
                                            >
                                                <div style={{ width: Math.max(3, s.value * 2), height: Math.max(3, s.value * 2), borderRadius: '50%', background: C.text }} />
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </>
                )
            }

            {/* Spacer */}
            <div style={{ flex: 1 }} />

            {/* Star */}
            <button
                onClick={toggleStar}
                style={{ ...iconBtn(activePage.isStarred ? '#FBBF24' : C.faint, 28, 28) }}
                onMouseEnter={e => { e.currentTarget.style.background = C.hover; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >
                <Star size={14} fill={activePage.isStarred ? '#FBBF24' : 'none'} />
            </button>

            {/* Tags */}
            <div style={{ position: 'relative' }}>
                <button
                    onClick={() => setShowTags(!showTags)}
                    style={iconBtn(C.faint, 28, 28)}
                    onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.faint; }}
                >
                    <Tag size={14} />
                </button>
                <AnimatePresence>
                    {showTags && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                            transition={settings.fluidUI ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0.15 }}
                            style={{
                                position: 'absolute', bottom: '100%', marginBottom: 8, right: 0,
                                display: 'flex', gap: 6, padding: 10, borderRadius: 12,
                                background: C.surface, border: `1px solid ${C.border}`,
                                boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
                                zIndex: 100
                            }}
                        >
                            {TAG_TYPES.map(tag => (
                                <button
                                    key={tag.value}
                                    onClick={() => toggleTag(tag.value)}
                                    style={{
                                        padding: '4px 10px', fontSize: 10, fontWeight: 500,
                                        borderRadius: 6, border: 'none', cursor: 'pointer',
                                        transition: 'all 0.2s ease', fontFamily: 'inherit',
                                        opacity: activePage.tags.includes(tag.value) ? 1 : 0.5,
                                        transform: activePage.tags.includes(tag.value) ? 'scale(1.05)' : 'scale(1)',
                                        background: tag.value === 'exam' ? 'rgba(239,68,68,0.1)' :
                                            tag.value === 'reading' ? 'rgba(76,141,255,0.1)' :
                                                tag.value === 'important' ? 'rgba(251,191,36,0.1)' :
                                                    'rgba(52,211,153,0.1)',
                                        color: tag.value === 'exam' ? '#F87171' :
                                            tag.value === 'reading' ? '#6BA3FF' :
                                                tag.value === 'important' ? '#FBBF24' :
                                                    '#34D399',
                                    }}
                                >
                                    {tag.name}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <Divider />

            {/* Undo/Redo */}
            <button onClick={() => undo()}
                style={iconBtn(C.faint, 28, 28)}
                onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.faint; }}
            >
                <Undo2 size={14} />
            </button>
            <button onClick={() => redo()}
                style={iconBtn(C.faint, 28, 28)}
                onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.faint; }}
            >
                <Redo2 size={14} />
            </button>

            <Divider />

            {/* Zoom */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <button onClick={() => setZoom(zoom - 0.1)}
                    style={iconBtn(C.faint, 24, 24)}
                    onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.faint; }}
                >
                    <ZoomOut size={13} />
                </button>
                <span style={{ fontSize: 10, fontWeight: 500, minWidth: 32, textAlign: 'center', color: C.faint }}>
                    {Math.round(zoom * 100)}%
                </span>
                <button onClick={() => setZoom(zoom + 0.1)}
                    style={iconBtn(C.faint, 24, 24)}
                    onMouseEnter={e => { e.currentTarget.style.background = C.hover; e.currentTarget.style.color = C.text; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.faint; }}
                >
                    <ZoomIn size={13} />
                </button>
            </div>
        </div>
    );
}
