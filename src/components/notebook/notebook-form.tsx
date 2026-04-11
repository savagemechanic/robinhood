"use client";

import { useState, useTransition, useCallback, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TiptapEditor } from "./tiptap-editor";
import { createNotebook, updateNotebook } from "@/actions/notebooks";
import type { CreateNotebookInput } from "@/validations/notebook";

interface NotebookFormProps {
  notebook?: {
    id: string;
    title: string;
    content: Record<string, unknown> | null;
    tags: string[] | null;
  };
}

export function NotebookForm({ notebook }: NotebookFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [error, setError] = useState("");
  const [title, setTitle] = useState(notebook?.title ?? "");
  const [content, setContent] = useState<Record<string, unknown> | undefined>(
    notebook?.content ?? undefined
  );
  const [plainText, setPlainText] = useState("");
  const [tags, setTags] = useState<string[]>(notebook?.tags ?? []);
  const [tagInput, setTagInput] = useState("");

  const handleEditorChange = useCallback(
    (json: Record<string, unknown>, text: string) => {
      setContent(json);
      setPlainText(text);
    },
    []
  );

  function addTag(value: string) {
    const trimmed = value.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag));
  }

  function handleTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    }
    if (e.key === "Backspace" && tagInput === "" && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  }

  function handleSubmit() {
    if (!title.trim()) return;

    const input: CreateNotebookInput = {
      title: title.trim(),
      content,
      plainText,
      tags,
    };

    setError("");
    startTransition(async () => {
      try {
        const result = notebook
          ? await updateNotebook(notebook.id, input)
          : await createNotebook(input);

        if ("error" in result) {
          const err = (result as any).error;
          setError(typeof err === "string" ? err : "Failed to save note");
          return;
        }

        router.push("/notebook");
      } catch (err: any) {
        setError(err.message ?? "Failed to save note");
      }
    });
  }

  const isEditing = !!notebook;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {isEditing ? "Edit Note" : "New Note"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {isEditing
            ? "Update your notebook entry."
            : "Capture your trading thoughts, strategies, and ideas."}
        </p>
      </div>

      <div className="space-y-4">
        {/* Title */}
        <div className="space-y-2">
          <label
            htmlFor="notebook-title"
            className="text-sm font-medium leading-none"
          >
            Title
          </label>
          <Input
            id="notebook-title"
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <label
            htmlFor="notebook-tags"
            className="text-sm font-medium leading-none"
          >
            Tags
          </label>
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-input px-2.5 py-1.5">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1 hover:text-destructive"
                  aria-label={`Remove tag ${tag}`}
                >
                  &times;
                </button>
              </Badge>
            ))}
            <input
              id="notebook-tags"
              type="text"
              className="min-w-[120px] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              placeholder={
                tags.length === 0 ? "Add tags (press Enter or comma)..." : ""
              }
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              onBlur={() => {
                if (tagInput.trim()) addTag(tagInput);
              }}
            />
          </div>
        </div>

        {/* Editor */}
        <div className="space-y-2">
          <label className="text-sm font-medium leading-none">Content</label>
          <TiptapEditor
            content={notebook?.content ?? undefined}
            onChange={handleEditorChange}
            placeholder="Start writing your note..."
          />
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button onClick={handleSubmit} disabled={isPending || !title.trim()}>
            {isPending
              ? isEditing
                ? "Saving..."
                : "Creating..."
              : isEditing
                ? "Save Changes"
                : "Create Note"}
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/notebook")}
            disabled={isPending}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
