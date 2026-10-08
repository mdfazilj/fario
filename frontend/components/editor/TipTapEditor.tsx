'use client';

import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  ChevronDown,
} from 'lucide-react';

interface TipTapEditorProps {
  contentHtml: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export default function TipTapEditor({
  contentHtml,
  onChange,
  placeholder = 'Write product description here...',
}: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[var(--lagoon)] underline font-medium hover:opacity-80',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: contentHtml || '',
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Sync external contentHtml changes if needed
  useEffect(() => {
    if (editor && contentHtml !== undefined) {
      const currentHtml = editor.getHTML();
      if (currentHtml !== contentHtml && (currentHtml === '<p></p>' || !editor.isFocused)) {
        editor.commands.setContent(contentHtml || '');
      }
    }
  }, [contentHtml, editor]);

  if (!editor) {
    return (
      <div className="p-4 bg-[var(--daylight)] rounded-control text-xs text-[var(--slate)] font-mono">
        Loading editor engine...
      </div>
    );
  }

  const addImage = () => {
    const url = window.prompt('Enter Image URL:');
    if (url) {
      const alt = window.prompt('Enter image alt text:') || '';
      editor.chain().focus().setImage({ src: url, alt }).run();
    }
  };

  const addLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL:', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const handleHeadingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'p') {
      editor.chain().focus().setParagraph().run();
    } else if (val === 'h1') {
      editor.chain().focus().toggleHeading({ level: 1 }).run();
    } else if (val === 'h2') {
      editor.chain().focus().toggleHeading({ level: 2 }).run();
    } else if (val === 'h3') {
      editor.chain().focus().toggleHeading({ level: 3 }).run();
    }
  };

  const getCurrentHeadingValue = () => {
    if (editor.isActive('heading', { level: 1 })) return 'h1';
    if (editor.isActive('heading', { level: 2 })) return 'h2';
    if (editor.isActive('heading', { level: 3 })) return 'h3';
    return 'p';
  };

  const clearFormatting = () => {
    editor.chain().focus().unsetAllMarks().clearNodes().run();
  };

  return (
    <div className="border border-[var(--hairline)] rounded-panel bg-[var(--paper)] overflow-hidden shadow-xs">
      {/* Editor Toolbar - Styled exactly like the screenshot */}
      <div className="flex flex-wrap items-center gap-1.5 p-2 sm:p-2.5 border-b border-[var(--hairline)] bg-[var(--daylight)] select-none">
        {/* Normal / Headings Selector Dropdown */}
        <div className="relative inline-flex items-center">
          <select
            value={getCurrentHeadingValue()}
            onChange={handleHeadingChange}
            className="appearance-none bg-white border border-[var(--hairline)] text-xs font-semibold text-[var(--ink)] py-1.5 pl-3 pr-7 rounded-control cursor-pointer focus:outline-none focus:ring-1 focus:ring-[var(--lagoon)]"
          >
            <option value="p">Normal</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--slate)] absolute right-2 pointer-events-none" />
        </div>

        <div className="w-[1px] h-5 bg-[var(--hairline)] mx-1" />

        {/* Bold Button */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 sm:p-2 rounded-control font-bold hover:bg-black/5 transition-colors ${
            editor.isActive('bold')
              ? 'bg-black/10 text-[var(--lagoon)] font-extrabold'
              : 'text-[var(--ink)]'
          }`}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </button>

        {/* Italic Button */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 sm:p-2 rounded-control italic hover:bg-black/5 transition-colors ${
            editor.isActive('italic')
              ? 'bg-black/10 text-[var(--lagoon)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </button>

        {/* Underline Button */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`p-1.5 sm:p-2 rounded-control hover:bg-black/5 transition-colors ${
            editor.isActive('underline')
              ? 'bg-black/10 text-[var(--lagoon)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Underline (Ctrl+U)"
        >
          <UnderlineIcon className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-5 bg-[var(--hairline)] mx-1" />

        {/* Numbered List Button (1. 2. 3.) */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 sm:p-2 rounded-control hover:bg-black/5 transition-colors ${
            editor.isActive('orderedList')
              ? 'bg-black/10 text-[var(--lagoon)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        {/* Bulleted List Button (• • •) */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 sm:p-2 rounded-control hover:bg-black/5 transition-colors ${
            editor.isActive('bulletList')
              ? 'bg-black/10 text-[var(--lagoon)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Bulleted List"
        >
          <List className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-5 bg-[var(--hairline)] mx-1" />

        {/* Link Button */}
        <button
          type="button"
          onClick={addLink}
          className={`p-1.5 sm:p-2 rounded-control hover:bg-black/5 transition-colors ${
            editor.isActive('link')
              ? 'bg-black/10 text-[var(--lagoon)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Insert Link"
        >
          <LinkIcon className="w-4 h-4" />
        </button>

        {/* Image Button */}
        <button
          type="button"
          onClick={addImage}
          className="p-1.5 sm:p-2 rounded-control hover:bg-black/5 text-[var(--ink)] transition-colors"
          title="Insert Image"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        {/* Tx / Remove Formatting Button */}
        <button
          type="button"
          onClick={clearFormatting}
          className="p-1.5 sm:p-2 rounded-control hover:bg-black/5 text-[var(--ink)] transition-colors font-serif font-semibold text-xs flex items-center gap-0.5"
          title="Clear Formatting"
        >
          <span className="font-serif italic font-bold">T</span>
          <span className="text-[10px] font-sans font-bold -ml-0.5">x</span>
        </button>
      </div>

      {/* Editor Content Area - Rich Formatting Styles */}
      <div className="p-4 sm:p-5 min-h-[240px] max-h-[500px] overflow-y-auto bg-white">
        <EditorContent
          editor={editor}
          className="prose max-w-none text-sm leading-relaxed text-[var(--ink)] focus:outline-none [&_.is-editor-empty]:before:text-gray-400 [&_.is-editor-empty]:before:content-[attr(data-placeholder)] [&_.is-editor-empty]:before:float-left [&_.is-editor-empty]:before:pointer-events-none [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_li]:my-1 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:my-2 [&_p]:my-2 [&_strong]:font-bold text-[var(--ink)]"
        />
      </div>
    </div>
  );
}
