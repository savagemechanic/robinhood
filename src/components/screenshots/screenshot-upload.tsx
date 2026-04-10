"use client";

import { useRef, useState, useTransition, useCallback } from "react";
import { uploadScreenshot } from "@/actions/screenshots";
import { Upload, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScreenshotUploadProps {
  tradeId: string;
  onUploadComplete?: () => void;
}

export function ScreenshotUpload({ tradeId, onUploadComplete }: ScreenshotUploadProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      setError(null);

      startTransition(async () => {
        try {
          for (const file of Array.from(files)) {
            const formData = new FormData();
            formData.set("file", file);
            formData.set("tradeId", tradeId);
            await uploadScreenshot(formData);
          }
          onUploadComplete?.();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Upload failed");
        }
      });
    },
    [tradeId, onUploadComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        disabled={isPending}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-sm text-muted-foreground transition-colors",
          isDragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50",
          isPending && "pointer-events-none opacity-50"
        )}
      >
        {isPending ? (
          <Loader2 className="size-6 animate-spin" />
        ) : (
          <Upload className="size-6" />
        )}
        <span>
          {isPending ? "Uploading..." : "Drag images here or click to upload"}
        </span>
        <span className="text-xs text-muted-foreground/60">
          PNG, JPG, GIF up to 5MB
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
