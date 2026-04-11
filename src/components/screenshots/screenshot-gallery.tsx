"use client";

import { useState, useTransition } from "react";
import { deleteScreenshot } from "@/actions/screenshots";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Loader2, ImageIcon } from "lucide-react";

interface ScreenshotGalleryProps {
  screenshots: Array<{
    id: string;
    url: string;
    filename: string | null;
    sortOrder: number;
    createdAt: Date;
  }>;
  tradeId: string;
}

export function ScreenshotGallery({ screenshots, tradeId }: ScreenshotGalleryProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const selectedScreenshot = screenshots.find((s) => s.id === selectedId);

  function handleDelete(screenshotId: string) {
    if (!confirm("Delete this screenshot?")) return;

    setDeletingId(screenshotId);
    startTransition(async () => {
      try {
        await deleteScreenshot(screenshotId);
        if (selectedId === screenshotId) setSelectedId(null);
        router.refresh();
      } catch {
        alert("Failed to delete screenshot. Please try again.");
      } finally {
        setDeletingId(null);
      }
    });
  }

  if (screenshots.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
        <ImageIcon className="size-8" />
        <p className="text-sm">No screenshots yet</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {screenshots.map((screenshot) => (
          <div key={screenshot.id} className="group relative">
            <button
              type="button"
              onClick={() => setSelectedId(screenshot.id)}
              className="block w-full overflow-hidden rounded-md border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={screenshot.url}
                alt={screenshot.filename ?? "Trade screenshot"}
                className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
              />
            </button>

            <Button
              variant="destructive"
              size="icon-xs"
              className="absolute top-1 right-1 opacity-0 transition-opacity group-hover:opacity-100"
              onClick={() => handleDelete(screenshot.id)}
              disabled={isPending && deletingId === screenshot.id}
            >
              {isPending && deletingId === screenshot.id ? (
                <Loader2 className="animate-spin" />
              ) : (
                <X />
              )}
            </Button>

            {screenshot.filename && (
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {screenshot.filename}
              </p>
            )}
          </div>
        ))}
      </div>

      <Dialog
        open={selectedId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogTitle className="sr-only">
            {selectedScreenshot?.filename ?? "Screenshot"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Full size view of trade screenshot
          </DialogDescription>
          {selectedScreenshot && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={selectedScreenshot.url}
              alt={selectedScreenshot.filename ?? "Trade screenshot"}
              className="w-full rounded-md"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
