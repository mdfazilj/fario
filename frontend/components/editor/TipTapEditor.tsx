'use client';

import React, { useEffect, useState } from 'react';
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
  Code,
  Code2,
  Quote,
  Minus,
  Table as TableIcon,
  Info,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import MediaUploadModal, { SelectedMediaItem } from '@/components/admin/MediaUploadModal';

interface TipTapEditorProps {
  contentHtml: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export default function TipTapEditor({
  contentHtml,
  onChange,
  placeholder = 'Write comprehensive lesson prose, code blocks, lists, and headings...',
}: TipTapEditorProps) {
  const [mediaModalOpen, setMediaModalOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4],
        },
      }),
      Underline,
      Image.configure({
        inline: true,
        allowBase64: true,
        HTMLAttributes: {
          class: 'rounded-control border border-[var(--hairline)] max-w-full my-4 shadow-xs',
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[var(--evergreen)] underline font-medium hover:opacity-80',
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

  const handleMediaSelected = (media: SelectedMediaItem) => {
    if (!media.url) return;
    editor
      .chain()
      .focus()
      .setImage({
        src: media.url,
        alt: media.altText || media.filename || '',
        title: media.caption || '',
      })
      .run();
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

  const insertCallout = (type: 'note' | 'tip' | 'warning') => {
    const configs = {
      note: {
        border: 'border-l-4 border-l-[var(--evergreen)] bg-[var(--paper-warm)] text-[var(--ink)]',
        label: 'Note',
      },
      tip: {
        border: 'border-l-4 border-l-[var(--mint)] bg-[var(--daylight)] text-[var(--evergreen)]',
        label: 'Pro Tip',
      },
      warning: {
        border: 'border-l-4 border-l-amber-500 bg-amber-50 text-amber-950',
        label: 'Important',
      },
    };
    const c = configs[type];
    const html = `<div class="p-4 my-4 rounded-r-control ${c.border}"><p><strong>${c.label}:</strong> Enter callout instruction or advice here.</p></div><p></p>`;
    editor.chain().focus().insertContent(html).run();
  };

  const insertTable = () => {
    const tableHtml = `
      <table class="w-full text-left border-collapse my-4 border border-[var(--hairline)]">
        <thead>
          <tr class="bg-[var(--daylight)] border-b border-[var(--hairline)]">
            <th class="p-2.5 font-mono text-xs font-bold border-r border-[var(--hairline)]">Feature</th>
            <th class="p-2.5 font-mono text-xs font-bold border-r border-[var(--hairline)]">Description</th>
            <th class="p-2.5 font-mono text-xs font-bold">Standard</th>
          </tr>
        </thead>
        <tbody>
          <tr class="border-b border-[var(--hairline)]">
            <td class="p-2.5 text-xs font-medium border-r border-[var(--hairline)]">Row 1 Item</td>
            <td class="p-2.5 text-xs border-r border-[var(--hairline)]">Detailed technical description</td>
            <td class="p-2.5 text-xs">Production Ready</td>
          </tr>
          <tr>
            <td class="p-2.5 text-xs font-medium border-r border-[var(--hairline)]">Row 2 Item</td>
            <td class="p-2.5 text-xs border-r border-[var(--hairline)]">Additional operational notes</td>
            <td class="p-2.5 text-xs">Recommended</td>
          </tr>
        </tbody>
      </table>
      <p></p>
    `;
    editor.chain().focus().insertContent(tableHtml).run();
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
    } else if (val === 'h4') {
      editor.chain().focus().toggleHeading({ level: 4 }).run();
    }
  };

  const getCurrentHeadingValue = () => {
    if (editor.isActive('heading', { level: 1 })) return 'h1';
    if (editor.isActive('heading', { level: 2 })) return 'h2';
    if (editor.isActive('heading', { level: 3 })) return 'h3';
    if (editor.isActive('heading', { level: 4 })) return 'h4';
    return 'p';
  };

  const clearFormatting = () => {
    editor.chain().focus().unsetAllMarks().clearNodes().run();
  };

  return (
    <div className="border border-[var(--hairline)] rounded-panel bg-[var(--paper)] overflow-hidden shadow-xs">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[var(--hairline)] bg-[var(--daylight)] select-none">
        {/* Headings Selector Dropdown */}
        <div className="relative inline-flex items-center">
          <select
            value={getCurrentHeadingValue()}
            onChange={handleHeadingChange}
            className="appearance-none bg-white border border-[var(--hairline)] text-xs font-semibold text-[var(--ink)] py-1.5 pl-2.5 pr-6 rounded-control cursor-pointer focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)]"
          >
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--slate)] absolute right-1.5 pointer-events-none" />
        </div>

        <div className="w-[1px] h-5 bg-[var(--hairline)] mx-1" />

        {/* Bold */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded-control font-bold hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('bold')
              ? 'bg-black/10 text-[var(--evergreen)] font-extrabold'
              : 'text-[var(--ink)]'
          }`}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>

        {/* Italic */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded-control italic hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('italic')
              ? 'bg-black/10 text-[var(--evergreen)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>

        {/* Underline */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`p-1.5 rounded-control hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('underline')
              ? 'bg-black/10 text-[var(--evergreen)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Underline (Ctrl+U)"
        >
          <UnderlineIcon className="w-3.5 h-3.5" />
        </button>

        {/* Inline Code */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={`p-1.5 rounded-control font-mono hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('code')
              ? 'bg-black/10 text-[var(--evergreen)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Inline Code"
        >
          <Code className="w-3.5 h-3.5" />
        </button>

        <div className="w-[1px] h-5 bg-[var(--hairline)] mx-1" />

        {/* Ordered List */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded-control hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('orderedList')
              ? 'bg-black/10 text-[var(--evergreen)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Numbered List"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        {/* Bullet List */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded-control hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('bulletList')
              ? 'bg-black/10 text-[var(--evergreen)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Bulleted List"
        >
          <List className="w-3.5 h-3.5" />
        </button>

        {/* Blockquote */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`p-1.5 rounded-control hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('blockquote')
              ? 'bg-black/10 text-[var(--evergreen)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Blockquote"
        >
          <Quote className="w-3.5 h-3.5" />
        </button>

        {/* Code Block */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={`p-1.5 rounded-control hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('codeBlock')
              ? 'bg-black/10 text-[var(--evergreen)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Formatted Code Block"
        >
          <Code2 className="w-3.5 h-3.5" />
        </button>

        <div className="w-[1px] h-5 bg-[var(--hairline)] mx-1" />

        {/* Link Button */}
        <button
          type="button"
          onClick={addLink}
          className={`p-1.5 rounded-control hover:bg-black/5 transition-colors cursor-pointer ${
            editor.isActive('link')
              ? 'bg-black/10 text-[var(--evergreen)] font-bold'
              : 'text-[var(--ink)]'
          }`}
          title="Insert Link"
        >
          <LinkIcon className="w-3.5 h-3.5" />
        </button>

        {/* Image / Media Upload Modal Trigger */}
        <button
          type="button"
          onClick={() => setMediaModalOpen(true)}
          className="p-1.5 rounded-control hover:bg-black/5 text-[var(--ink)] transition-colors cursor-pointer"
          title="Insert Image (Upload, Library, or URL)"
        >
          <ImageIcon className="w-3.5 h-3.5" />
        </button>

        {/* Table Template */}
        <button
          type="button"
          onClick={insertTable}
          className="p-1.5 rounded-control hover:bg-black/5 text-[var(--ink)] transition-colors cursor-pointer"
          title="Insert Table"
        >
          <TableIcon className="w-3.5 h-3.5" />
        </button>

        {/* Horizontal Divider */}
        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="p-1.5 rounded-control hover:bg-black/5 text-[var(--ink)] transition-colors cursor-pointer"
          title="Horizontal Divider"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <div className="w-[1px] h-5 bg-[var(--hairline)] mx-1" />

        {/* Callout Blocks Dropdown / Quick Buttons */}
        <button
          type="button"
          onClick={() => insertCallout('note')}
          className="px-2 py-1 text-[10px] font-mono font-bold rounded bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
          title="Insert Note Box"
        >
          <Info className="w-3 h-3" />
          <span>+ Note</span>
        </button>
        <button
          type="button"
          onClick={() => insertCallout('tip')}
          className="px-2 py-1 text-[10px] font-mono font-bold rounded bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
          title="Insert Tip Box"
        >
          <Sparkles className="w-3 h-3" />
          <span>+ Tip</span>
        </button>
        <button
          type="button"
          onClick={() => insertCallout('warning')}
          className="px-2 py-1 text-[10px] font-mono font-bold rounded bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
          title="Insert Warning Box"
        >
          <AlertTriangle className="w-3 h-3" />
          <span>+ Warning</span>
        </button>

        {/* Clear Formatting */}
        <button
          type="button"
          onClick={clearFormatting}
          className="p-1.5 rounded-control hover:bg-black/5 text-[var(--ink)] transition-colors font-serif font-semibold text-xs flex items-center gap-0.5 ml-auto cursor-pointer"
          title="Clear Formatting"
        >
          <span className="font-serif italic font-bold">T</span>
          <span className="text-[10px] font-sans font-bold -ml-0.5">x</span>
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="p-4 sm:p-5 min-h-[260px] max-h-[580px] overflow-y-auto bg-white prose-fairo">
        <EditorContent
          editor={editor}
          className="focus:outline-none min-h-[220px] text-xs sm:text-sm leading-relaxed"
        />
      </div>

      {/* Media Upload & Image Picker Modal */}
      <MediaUploadModal
        isOpen={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        onSelect={handleMediaSelected}
        title="Insert Image into Lesson Content"
        allowedTypes="images"
      />
    </div>
  );
}
