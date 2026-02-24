import React, { useEffect, useState, useRef } from 'react';
import { Editor } from '@tiptap/react';
import { Bold, Italic, Languages } from 'lucide-react';

interface FloatingMenuProps {
    editor: Editor;
}

export function FloatingMenu({ editor }: FloatingMenuProps) {
    const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const updatePosition = () => {
            const { view } = editor;
            const { state } = view;
            const { selection } = state;

            if (selection.empty || !view.dom.offsetParent) {
                setPosition(null);
                return;
            }

            // Get coordinates of the selection relative to viewport
            const { from, to } = selection;
            const start = view.coordsAtPos(from);
            const end = view.coordsAtPos(to);

            // Get editor's position to calculate relative coordinates
            const editorRect = view.dom.getBoundingClientRect();

            // Calculate center top position relative to the editor container
            const left = (start.left + end.left) / 2 - editorRect.left;
            const top = start.top - editorRect.top - 10;

            setPosition({ top, left });
        };

        editor.on('selectionUpdate', updatePosition);
        editor.on('focus', updatePosition);
        editor.on('blur', () => { setTimeout(() => setPosition(null), 150); });

        // Update on scroll or resize to keep it pinned
        window.addEventListener('resize', updatePosition);
        return () => {
            editor.off('selectionUpdate', updatePosition);
            editor.off('focus', updatePosition);
            window.removeEventListener('resize', updatePosition);
        };
    }, [editor]);

    if (!position) return null;

    return (
        <div
            ref={menuRef}
            className="bubble-menu"
            style={{
                position: 'absolute',
                top: position.top,
                left: position.left,
                transform: 'translate(-50%, -100%)',
                zIndex: 1000,
                pointerEvents: 'auto',
            }}
            onMouseDown={e => e.preventDefault()}
        >
            <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={editor.isActive('bold') ? 'is-active' : ''}
                title="Negrito"
            >
                <Bold size={14} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={editor.isActive('italic') ? 'is-active' : ''}
                title="Itálico"
            >
                <Italic size={14} />
            </button>
            <div style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 4px' }} />
            <button
                onClick={() => {
                    const rt = prompt('Digite o Romanji (Furigana):');
                    if (rt !== null) {
                        if (rt === '') {
                            editor.chain().focus().unsetRuby().run();
                        } else {
                            editor.chain().focus().setRuby({ rt }).run();
                        }
                    }
                }}
                className={editor.isActive('ruby') ? 'is-active' : ''}
                style={{ gap: 4 }}
            >
                <Languages size={14} />
                <span style={{ fontSize: 11 }}>Romaji</span>
            </button>
        </div>
    );
}
