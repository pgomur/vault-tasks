import type { EditorThemeClasses } from 'lexical'

export const NOTES_THEME: EditorThemeClasses = {
  paragraph: 'min-h-5',
  heading: {
    h1: 'text-xl font-semibold leading-snug mt-2 first:mt-0',
    h2: 'text-lg font-semibold leading-snug mt-2 first:mt-0',
    h3: 'text-base font-semibold leading-snug mt-1.5 first:mt-0',
  },
  text: { bold: 'font-semibold', italic: 'italic' },
  list: {
    ul: 'list-disc pl-5 my-0.5',
    ol: 'list-decimal pl-5 my-0.5',
    listitem: 'my-0.5',
    nested: { listitem: 'list-none' },
  },
}
