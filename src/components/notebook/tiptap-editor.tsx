"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { cn } from "@/lib/utils";

interface TiptapEditorProps {
  content?: Record<string, unknown>;
  onChange?: (json: Record<string, unknown>, text: string) => void;
  placeholder?: string;
}

export function TiptapEditor({
  content,
  onChange,
  placeholder,
}: TiptapEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: placeholder ?? "Start writing...",
      }),
    ],
    content: content ?? "",
    onUpdate: ({ editor }) => {
      onChange?.(
        editor.getJSON() as Record<string, unknown>,
        editor.getText()
      );
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert max-w-none min-h-[200px] focus:outline-none p-4",
      },
    },
  });

  if (!editor) return null;

  return (
    <div className="rounded-md border">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 border-b p-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted",
            editor.isActive("bold") && "bg-muted font-bold"
          )}
        >
          B
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted italic",
            editor.isActive("italic") && "bg-muted"
          )}
        >
          I
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted line-through",
            editor.isActive("strike") && "bg-muted"
          )}
        >
          S
        </button>
        <span className="mx-1 w-px bg-border" />
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted",
            editor.isActive("heading", { level: 1 }) && "bg-muted"
          )}
        >
          H1
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted",
            editor.isActive("heading", { level: 2 }) && "bg-muted"
          )}
        >
          H2
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted",
            editor.isActive("heading", { level: 3 }) && "bg-muted"
          )}
        >
          H3
        </button>
        <span className="mx-1 w-px bg-border" />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted",
            editor.isActive("bulletList") && "bg-muted"
          )}
        >
          List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted",
            editor.isActive("orderedList") && "bg-muted"
          )}
        >
          1.
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted",
            editor.isActive("blockquote") && "bg-muted"
          )}
        >
          Quote
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={cn(
            "rounded px-2 py-1 text-sm hover:bg-muted",
            editor.isActive("codeBlock") && "bg-muted"
          )}
        >
          Code
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
