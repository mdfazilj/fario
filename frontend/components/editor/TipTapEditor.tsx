'use client';

import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, Heading2, Quote, Link as LinkIcon, Image as ImageIcon, MessageSquare, AlertCircle } from 'lucide-react';

interface TipTapEditorProps {
  contentHtml: string;
  onChange: (html: string) => void;
}

export default function TipTapEditor({ contentHtml, onChange }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Link.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder: 'Write your post here or press / for blocks...',
      }),
    ],
    content: contentHtml,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) {
    return <div className="p-4 bg-[var(--daylight)] rounded-control text-sm text-[var(--slate)]">Loading editor engine...</div>;
  }

  const addImage = () => {
    const url = window.prompt('Enter Image URL:');
    if (url) {
      const alt = window.prompt('Enter image alt text (required for WCAG compliance):') || '';
      editor.chain().focus().setImage({ src: url, alt }).run();
    }
  };

  const addSidenote = () => {
    const anchorText = window.prompt('Enter phrase to attach margin note to:');
    if (!anchorText) return;
    const noteText = window.prompt('Enter margin note text:');
    if (!noteText) return;

    const html = `<span class="sidenote-anchor" data-note="${noteText.replace(/"/g, '&quot;')}">${anchorText}</span>`;
    editor.chain().focus().insertContent(html).run();
  };

  const addCallout = () => {
    const calloutText = window.prompt('Enter key callout message:');
    if (!calloutText) return;
    const html = `<div class="callout-block"><p><strong>Callout:</strong> ${calloutText}</p></div>`;
    editor.chain().focus().insertContent(html).run();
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

  const addButtonLink = () => {
    const text = window.prompt('Enter link button label text:');
    if (!text) return;
    const url = window.prompt('Enter destination URL:');
    if (!url) return;

    const html = `<p><a href="${url}" class="btn-post-link" target="_blank" rel="noopener noreferrer">${text} →</a></p>`;
    editor.chain().focus().insertContent(html).run();
  };

  return (
    <div className="border border-[var(--hairline)] rounded-panel bg-[var(--paper)] overflow-hidden">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 p-3 border-b border-[var(--hairline)] bg-[var(--daylight)]">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded-control hover:bg-black/5 ${editor.isActive('bold') ? 'bg-black/10 text-[var(--lagoon)]' : 'text-[var(--ink)]'}`}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded-control hover:bg-black/5 ${editor.isActive('italic') ? 'bg-black/10 text-[var(--lagoon)]' : 'text-[var(--ink)]'}`}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-2 rounded-control hover:bg-black/5 ${editor.isActive('heading', { level: 2 }) ? 'bg-black/10 text-[var(--lagoon)]' : 'text-[var(--ink)]'}`}
          title="Heading 2"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`p-2 rounded-control hover:bg-black/5 ${editor.isActive('blockquote') ? 'bg-black/10 text-[var(--lagoon)]' : 'text-[var(--ink)]'}`}
          title="Quote"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={addLink}
          className={`p-2 rounded-control hover:bg-black/5 ${editor.isActive('link') ? 'bg-black/10 text-[var(--lagoon)]' : 'text-[var(--ink)]'}`}
          title="Insert Link"
        >
          <LinkIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={addImage}
          className="p-2 rounded-control hover:bg-black/5 text-[var(--ink)]"
          title="Insert Image (Alt text required)"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-[var(--hairline)] mx-1" />

        {/* Custom Fairo Blocks */}
        <button
          type="button"
          onClick={addButtonLink}
          className="px-2.5 py-1 text-xs font-bold text-white bg-[var(--lagoon)] border border-[var(--lagoon)] rounded-control hover:opacity-90 transition-opacity flex items-center gap-1"
          title="Insert Rectangular Link Button"
        >
          <LinkIcon className="w-3.5 h-3.5 text-white" />
          + Button Link
        </button>
        <button
          type="button"
          onClick={addSidenote}
          className="px-2.5 py-1 text-xs font-bold text-[var(--ink)] bg-[var(--marigold)]/30 border border-[var(--marigold)] rounded-control hover:bg-[var(--marigold)]/50 transition-colors flex items-center gap-1"
          title="Insert Sidenote / Margin note"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[var(--warning)]" />
          Sidenote
        </button>
        <button
          type="button"
          onClick={addCallout}
          className="px-2.5 py-1 text-xs font-bold text-[var(--lagoon)] bg-[var(--mint)] border border-[var(--hairline)] rounded-control hover:opacity-90 transition-opacity flex items-center gap-1"
          title="Insert Callout Block"
        >
          <AlertCircle className="w-3.5 h-3.5 text-[var(--lagoon)]" />
          Callout
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="p-6 prose-reading">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
