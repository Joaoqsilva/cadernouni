import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extension-placeholder';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Underline } from '@tiptap/extension-underline';
import { Highlight } from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Ruby } from '@/lib/RubyExtension';
import { FloatingMenu } from '@/components/FloatingMenu';
import { useAppStore } from '@/store/useAppStore';
import { debounce } from '@/lib/utils';
import { Bold, Italic, Languages } from 'lucide-react';
import type { Page } from '@/types';

interface CornellEditorProps {
    page: Page;
}

export function CornellEditor({ page }: CornellEditorProps) {
    const { updatePage, editorMode, settings } = useAppStore();
    const editorClassBase = settings.pageStyle === 'grid' && settings.gridSnap ? 'grid-snap-active' : '';

    const lastSavedNotes = useRef(page.content);
    const lastSavedCues = useRef(page.cornellCues);
    const lastSavedSummary = useRef(page.cornellSummary);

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
                Ruby,
            ],
            content: (page as any)[field] || '',
            editable: editorMode === 'write',
            onUpdate: ({ editor }: { editor: any }) => {
                const html = editor.getHTML();
                if (field === 'content') lastSavedNotes.current = html;
                if (field === 'cornellCues') lastSavedCues.current = html;
                if (field === 'cornellSummary') lastSavedSummary.current = html;
                updatePage(page.id, { [field]: html });
            },
            editorProps: {
                attributes: {
                    class: `tiptap-editor cornell-${field} ${editorClassBase}`,
                },
                transformPastedHTML(html: string) {
                    return html.replace(/ {2,}/g, (match) => '&nbsp;'.repeat(match.length));
                },
            },
            parseOptions: {
                preserveWhitespace: 'full' as const,
            },
        };
    };

    const cuesEditor = useEditor(createEditorConfig('cornellCues', 'Tópicos...'));
    const notesEditor = useEditor(createEditorConfig('content', 'Notas da aula...'));
    const summaryEditor = useEditor(createEditorConfig('cornellSummary', 'Resumo final...'));

    // Update editor attributes when settings change
    useEffect(() => {
        [cuesEditor, notesEditor, summaryEditor].forEach((ed, i) => {
            if (ed) {
                const fields: ('cornellCues' | 'content' | 'cornellSummary')[] = ['cornellCues', 'content', 'cornellSummary'];
                ed.setOptions({
                    editorProps: {
                        attributes: {
                            class: `tiptap-editor cornell-${fields[i]} ${editorClassBase}`,
                        },
                    },
                });
            }
        });
    }, [cuesEditor, notesEditor, summaryEditor, editorClassBase]);

    // Update editability
    useEffect(() => {
        [cuesEditor, notesEditor, summaryEditor].forEach(ed => {
            if (ed) ed.setEditable(editorMode === 'write');
        });
    }, [editorMode, cuesEditor, notesEditor, summaryEditor]);

    // Update content when page changes
    useEffect(() => {
        if (cuesEditor && page.cornellCues !== lastSavedCues.current) {
            cuesEditor.commands.setContent(page.cornellCues || '');
            lastSavedCues.current = page.cornellCues;
        }
        if (notesEditor && page.content !== lastSavedNotes.current) {
            notesEditor.commands.setContent(page.content || '');
            lastSavedNotes.current = page.content;
        }
        if (summaryEditor && page.cornellSummary !== lastSavedSummary.current) {
            summaryEditor.commands.setContent(page.cornellSummary || '');
            lastSavedSummary.current = page.cornellSummary;
        }
    }, [page.id, page.content, page.cornellCues, page.cornellSummary]);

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

    const renderBubbleMenu = (editor: any) => null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Upper part (Cues + Notes) */}
            <div style={{ display: 'flex', flex: 1, borderBottom: '2px solid var(--border)' }}>
                {/* Cues Column */}
                <div style={{
                    width: '30%',
                    borderRight: '2px solid var(--border)',
                    padding: '20px 15px 20px 50px',
                    background: 'rgba(var(--primary-rgb), 0.02)',
                    position: 'relative'
                }}>
                    <h4 style={{
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        color: 'var(--primary)',
                        marginBottom: '15px',
                        fontWeight: 700
                    }}>Tópicos & Dúvidas</h4>
                    {editorMode === 'write' && <FloatingMenu editor={cuesEditor} />}
                    <EditorContent editor={cuesEditor} />
                </div>

                {/* Notes Column */}
                <div style={{ width: '70%', padding: '20px 25px', position: 'relative' }}>
                    <h4 style={{
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        color: 'var(--paper-text)',
                        opacity: 0.5,
                        marginBottom: '15px',
                        fontWeight: 700
                    }}>Anotações Principais</h4>
                    {editorMode === 'write' && <FloatingMenu editor={notesEditor} />}
                    <EditorContent editor={notesEditor} />
                </div>
            </div>

            {/* Bottom part (Summary) */}
            <div style={{ height: '180px', padding: '20px 25px 20px 50px', background: 'rgba(var(--primary-rgb), 0.04)', position: 'relative' }}>
                <h4 style={{
                    fontSize: '11px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: 'var(--primary)',
                    marginBottom: '10px',
                    fontWeight: 700
                }}>Resumo</h4>
                {editorMode === 'write' && <FloatingMenu editor={summaryEditor} />}
                <EditorContent editor={summaryEditor} />
            </div>
        </div>
    );
}
