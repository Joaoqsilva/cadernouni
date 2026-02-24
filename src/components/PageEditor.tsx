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

interface PageEditorProps {
    page: Page;
}

export function PageEditor({ page }: PageEditorProps) {
    const { updatePage, editorMode, activeNotebookId, currentPageIndex, settings } = useAppStore();
    const lastSavedContent = useRef(page.content);
    const isUpdatingFromStore = useRef(false);

    const debouncedSave = useCallback(
        debounce((content: string) => {
            updatePage(page.id, { content });
        }, 2000),
        [page.id]
    );

    // Dynamic class for grid locking
    const editorClass = `tiptap-editor ${settings.pageStyle === 'grid' && settings.gridSnap ? 'grid-snap-active' : ''}`;

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [1, 2, 3] },
            }),
            Placeholder.configure({
                placeholder: 'Comece a escrever suas anotações...',
            }),
            TaskList,
            TaskItem.configure({ nested: true }),
            Underline,
            Highlight.configure({ multicolor: true }),
            TextStyle,
            Color,
            Ruby,
        ],
        content: page.content,
        editable: editorMode === 'write',
        onUpdate: ({ editor }) => {
            if (isUpdatingFromStore.current) return;

            // Detect visual overflow accurately
            const { view } = editor;
            const isOverflowing = view.dom.scrollHeight > view.dom.clientHeight + 5;

            if (isOverflowing) {
                const json = editor.getJSON();
                if (json.content && json.content.length > 0) {
                    const lastNode = json.content[json.content.length - 1];
                    const trimmedContent = { ...json, content: json.content.slice(0, -1) };

                    isUpdatingFromStore.current = true;
                    editor.commands.setContent(trimmedContent);
                    editor.commands.focus('end');
                    isUpdatingFromStore.current = false;

                    const html = editor.getHTML();
                    updatePage(page.id, { content: html });

                    let moveContent = '';
                    if (lastNode.content) {
                        const text = (lastNode.content as any[]).map((c: any) => c.text).join('');
                        if (lastNode.type === 'heading') {
                            moveContent = `<h${lastNode.attrs?.level || 1}>${text}</h${lastNode.attrs?.level || 1}>`;
                        } else {
                            moveContent = `<p>${text}</p>`;
                        }
                    } else {
                        moveContent = '<p></p>';
                    }

                    const store = useAppStore.getState();
                    const contextPages = store.pages
                        .filter(p => p.notebookId === (activeNotebookId || '') && p.sectionId === page.sectionId)
                        .sort((a, b) => a.pageNumber - b.pageNumber);
                    const isLastPage = currentPageIndex >= contextPages.length - 1;

                    setTimeout(() => {
                        if (isLastPage) {
                            const newPage = store.createPage(activeNotebookId || '', page.sectionId);
                            store.setActivePage(newPage.id);
                            setTimeout(() => {
                                store.updatePage(newPage.id, { content: moveContent });
                            }, 50);
                        } else {
                            store.nextPage();
                            const nextPageData = contextPages[currentPageIndex + 1];
                            if (nextPageData) {
                                const existingContent = nextPageData.content || '';
                                store.updatePage(nextPageData.id, { content: moveContent + existingContent });
                            }
                        }
                    }, 10);
                    return;
                }
            }

            const html = editor.getHTML();
            lastSavedContent.current = html;
            debouncedSave(html);
        },
        editorProps: {
            attributes: {
                class: editorClass,
            },
            transformPastedHTML(html) {
                return html.replace(/ {2,}/g, (match) => '&nbsp;'.repeat(match.length));
            },
        },
        parseOptions: {
            preserveWhitespace: 'full',
        }
    }, [page.id]);

    useEffect(() => {
        if (editor) {
            editor.setOptions({
                editorProps: {
                    attributes: {
                        class: editorClass,
                    },
                },
            });
        }
    }, [editor, editorClass]);

    useEffect(() => {
        if (editor && page.content !== lastSavedContent.current) {
            isUpdatingFromStore.current = true;
            editor.commands.setContent(page.content || '');
            lastSavedContent.current = page.content;
            isUpdatingFromStore.current = false;
        }
    }, [page.id, page.content, editor]);

    useEffect(() => {
        if (editor) {
            editor.setEditable(editorMode === 'write');
        }
    }, [editorMode, editor]);

    useEffect(() => {
        if (editor) {
            const handleUpdate = () => {
                const json = editor.getJSON();
                const firstNode = json.content?.[0] as any;
                if (firstNode?.type === 'heading' && firstNode.content?.[0]?.text) {
                    const title = firstNode.content[0].text;
                    if (title !== page.title) {
                        updatePage(page.id, { title });
                    }
                }
            };
            editor.on('update', handleUpdate);
            return () => { editor.off('update', handleUpdate); };
        }
    }, [editor, page.id, page.title]);

    if (!editor) return null;

    return (
        <div className="relative">
            {editorMode === 'write' && <FloatingMenu editor={editor} />}
            <EditorContent editor={editor} />
        </div>
    );
}
