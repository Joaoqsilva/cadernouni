import React, { useEffect, useRef, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extension-placeholder';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Underline } from '@tiptap/extension-underline';
import { Highlight } from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { useAppStore } from '@/store/useAppStore';
import { debounce } from '@/lib/utils';
import type { Page } from '@/types';

interface CornellEditorProps {
    page: Page;
}

export function CornellEditor({ page }: CornellEditorProps) {
    const { updatePage, editorMode } = useAppStore();

    const createEditorConfig = (field: 'cornellCues' | 'content' | 'cornellSummary', placeholder: string) => {
        return {
            extensions: [
                StarterKit.configure({
                    heading: { levels: [1, 2, 3] },
                }),
                Placeholder.configure({ placeholder }),
                TaskList,
                TaskItem.configure({ nested: true }),
                Underline,
                Highlight.configure({ multicolor: true }),
                TextStyle,
                Color,
            ],
            content: (page as any)[field] || '',
            editable: editorMode === 'write',
            onUpdate: ({ editor }: { editor: any }) => {
                const html = editor.getHTML();
                updatePage(page.id, { [field]: html });
            },
            editorProps: {
                attributes: {
                    class: `tiptap-editor cornell-${field}`,
                },
            },
        };
    };

    const cuesEditor = useEditor(createEditorConfig('cornellCues', 'Tópicos...'));
    const notesEditor = useEditor(createEditorConfig('content', 'Notas da aula...'));
    const summaryEditor = useEditor(createEditorConfig('cornellSummary', 'Resumo final...'));

    // Update editability
    useEffect(() => {
        [cuesEditor, notesEditor, summaryEditor].forEach(ed => {
            if (ed) ed.setEditable(editorMode === 'write');
        });
    }, [editorMode, cuesEditor, notesEditor, summaryEditor]);

    // Update content when page changes
    useEffect(() => {
        if (cuesEditor && page.cornellCues !== cuesEditor.getHTML()) {
            cuesEditor.commands.setContent(page.cornellCues || '');
        }
        if (notesEditor && page.content !== notesEditor.getHTML()) {
            notesEditor.commands.setContent(page.content || '');
        }
        if (summaryEditor && page.cornellSummary !== summaryEditor.getHTML()) {
            summaryEditor.commands.setContent(page.cornellSummary || '');
        }
    }, [page.id]);

    // Extract title from first heading in main notes
    useEffect(() => {
        if (notesEditor) {
            const handleUpdate = () => {
                const json = notesEditor.getJSON();
                const firstNode = json.content?.[0] as any;
                if (firstNode?.type === 'heading' && firstNode.content?.[0]?.text) {
                    const title = firstNode.content[0].text;
                    if (title !== page.title) {
                        updatePage(page.id, { title });
                    }
                }
            };
            notesEditor.on('update', handleUpdate);
            return () => { notesEditor.off('update', handleUpdate); };
        }
    }, [notesEditor, page.id, page.title]);

    if (!cuesEditor || !notesEditor || !summaryEditor) return null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Upper part (Cues + Notes) */}
            <div style={{ display: 'flex', flex: 1, borderBottom: '2px solid var(--border)' }}>
                {/* Cues Column */}
                <div style={{
                    width: '30%',
                    borderRight: '2px solid var(--border)',
                    padding: '20px 15px 20px 50px',
                    background: 'rgba(var(--primary-rgb), 0.02)'
                }}>
                    <h4 style={{
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        color: 'var(--primary)',
                        marginBottom: '15px',
                        fontWeight: 700
                    }}>Tópicos & Dúvidas</h4>
                    <EditorContent editor={cuesEditor} />
                </div>

                {/* Notes Column */}
                <div style={{ width: '70%', padding: '20px 25px' }}>
                    <h4 style={{
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        color: 'var(--muted)',
                        marginBottom: '15px',
                        fontWeight: 700
                    }}>Anotações Principais</h4>
                    <EditorContent editor={notesEditor} />
                </div>
            </div>

            {/* Bottom part (Summary) */}
            <div style={{ height: '180px', padding: '20px 25px 20px 50px', background: 'rgba(var(--primary-rgb), 0.04)' }}>
                <h4 style={{
                    fontSize: '11px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: 'var(--primary)',
                    marginBottom: '10px',
                    fontWeight: 700
                }}>Resumo</h4>
                <EditorContent editor={summaryEditor} />
            </div>
        </div>
    );
}
