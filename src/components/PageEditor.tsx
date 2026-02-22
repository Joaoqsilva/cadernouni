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

// Number of ruled lines per page
const LINES_PER_PAGE = 28;
const LINE_HEIGHT = 32; // Must match CSS --line-height

interface PageEditorProps {
    page: Page;
}

export function PageEditor({ page }: PageEditorProps) {
    const { updatePage, editorMode, nextPage, activeNotebookId, getNotebookPages, currentPageIndex } = useAppStore();
    const lastSavedContent = useRef(page.content);
    const isUpdatingFromStore = useRef(false);

    const debouncedSave = useCallback(
        debounce((content: string) => {
            updatePage(page.id, { content });
        }, 2000),
        [page.id]
    );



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
        ],
        content: page.content,
        editable: editorMode === 'write',
        onUpdate: ({ editor }) => {
            if (isUpdatingFromStore.current) return;

            // Detect visual overflow accurately
            const { view } = editor;
            // We use a small buffer (5px) to prevent jitter at exact boundary
            const isOverflowing = view.dom.scrollHeight > view.dom.clientHeight + 5;

            if (isOverflowing) {
                const json = editor.getJSON();
                if (json.content && json.content.length > 0) {
                    // Find the last node
                    const lastIndex = json.content.length - 1;
                    const lastNode = json.content[lastIndex];

                    // Remove last node from current page
                    const trimmedContent = { ...json, content: json.content.slice(0, -1) };
                    isUpdatingFromStore.current = true;
                    // Set content and restore cursor to end of new content
                    editor.commands.setContent(trimmedContent);
                    editor.commands.focus('end');
                    isUpdatingFromStore.current = false;

                    // Save current trimmed content
                    const html = editor.getHTML();
                    updatePage(page.id, { content: html });

                    // Helper to get text content from node
                    let moveContent = '';
                    if (lastNode.content) {
                        // Reconstruct HTML for the moved node approximately or just wrap in <p>
                        // For simple text nodes:
                        const text = (lastNode.content as any[]).map((c: any) => c.text).join('');
                        if (lastNode.type === 'heading') {
                            moveContent = `<h${lastNode.attrs?.level || 1}>${text}</h${lastNode.attrs?.level || 1}>`;
                        } else if (lastNode.type === 'taskList') {
                            // Task lists are complex to move partially, falling back to simple text for now
                            // ideally we should serialize the node to HTML
                            moveContent = `<p>${text}</p>`;
                        } else {
                            moveContent = `<p>${text}</p>`;
                        }
                    } else {
                        moveContent = '<p></p>';
                    }

                    // Move content to next page
                    const store = useAppStore.getState();
                    const contextPages = store.pages
                        .filter(p => p.notebookId === (activeNotebookId || '') && p.sectionId === page.sectionId)
                        .sort((a, b) => a.pageNumber - b.pageNumber);
                    const isLastPage = currentPageIndex >= contextPages.length - 1;

                    setTimeout(() => {
                        if (isLastPage) {
                            const newPage = store.createPage(activeNotebookId || '', page.sectionId);
                            store.setActivePage(newPage.id);
                            // Wait for store update then set content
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
            debouncedSave(html);
        },
        editorProps: {
            attributes: {
                class: 'tiptap-editor',
            },
        },
    });

    // Update editor when page changes (navigating pages)
    useEffect(() => {
        if (editor && page.content !== lastSavedContent.current) {
            isUpdatingFromStore.current = true;
            editor.commands.setContent(page.content || '');
            lastSavedContent.current = page.content;
            isUpdatingFromStore.current = false;
        }
    }, [page.id, page.content]);

    // Update editability
    useEffect(() => {
        if (editor) {
            editor.setEditable(editorMode === 'write');
        }
    }, [editorMode, editor]);

    // Extract title from first heading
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
            <EditorContent editor={editor} />
        </div>
    );
}
