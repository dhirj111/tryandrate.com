"use client";

import React, { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";

interface TipTapEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function TipTapEditor({ value, onChange }: TipTapEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3, 4],
        },
      }),
      LinkExtension.configure({
        openOnClick: false,
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          loading: "lazy",
        },
      }),
      Table.configure({
        resizable: false,
      }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div className="card">
        <p className="muted small">Loading editor...</p>
      </div>
    );
  }

  const addLink = () => {
    const url = window.prompt("Enter URL (https://...)");
    if (!url) return;
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const addImage = () => {
    const src = window.prompt("Enter image URL (e.g. /media/<id>/large.webp)");
    if (!src) return;
    const alt = window.prompt("Enter required image alt text") || "";
    const caption = window.prompt("Optional caption") || "";
    if (caption) {
      editor
        .chain()
        .focus()
        .insertContent(
          `<figure><img src="${src}" alt="${alt}" /><figcaption>${caption}</figcaption></figure>`
        )
        .run();
    } else {
      editor.chain().focus().setImage({ src, alt }).run();
    }
  };

  return (
    <div style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-sm)", background: "var(--color-surface)" }}>
      <div
        role="toolbar"
        aria-label="Article formatting"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.35rem",
          padding: "0.5rem",
          borderBottom: "1px solid var(--color-border)",
          background: "var(--color-surface-subtle)",
        }}
      >
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().setParagraph().run()}>P</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>H4</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleBold().run()}>Bold</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleItalic().run()}>Italic</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleBulletList().run()}>UL</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleOrderedList().run()}>OL</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleBlockquote().run()}>Quote</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>Code</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={addLink}>Link</button>
        <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={addImage}>Image</button>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
        >
          Table
        </button>
      </div>
      <div className="prose" style={{ padding: "1rem", minHeight: "320px" }}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
