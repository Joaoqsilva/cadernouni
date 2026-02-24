import { Mark, mergeAttributes } from '@tiptap/core';

export interface RubyOptions {
    HTMLAttributes: Record<string, any>;
}

declare module '@tiptap/core' {
    interface Commands<ReturnType> {
        ruby: {
            setRuby: (attributes: { rt: string }) => ReturnType;
            toggleRuby: (attributes: { rt: string }) => ReturnType;
            unsetRuby: () => ReturnType;
        };
    }
}

export const Ruby = Mark.create<RubyOptions>({
    name: 'ruby',

    addOptions() {
        return {
            HTMLAttributes: {},
        };
    },

    addAttributes() {
        return {
            rt: {
                default: null,
                parseHTML: element => element.getAttribute('data-rt'),
                renderHTML: attributes => {
                    if (!attributes.rt) return {};
                    return { 'data-rt': attributes.rt };
                },
            },
        };
    },

    parseHTML() {
        return [
            {
                tag: 'span[data-rt]',
            },
            {
                tag: 'ruby',
            },
        ];
    },

    renderHTML({ HTMLAttributes }) {
        return [
            'span',
            mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, { class: 'ruby-container' }),
            ['span', { class: 'ruby-base' }, 0],
            ['span', { class: 'ruby-text' }, HTMLAttributes['data-rt'] || ''],
        ];
    },

    addCommands() {
        return {
            setRuby:
                attributes =>
                    ({ commands }) => {
                        return commands.setMark(this.name, attributes);
                    },
            toggleRuby:
                attributes =>
                    ({ commands }) => {
                        return commands.toggleMark(this.name, attributes);
                    },
            unsetRuby:
                () =>
                    ({ commands }) => {
                        return commands.unsetMark(this.name);
                    },
        };
    },
});
