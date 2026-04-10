"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteNotebook } from "@/actions/notebooks";

interface NotebookItem {
  id: string;
  title: string;
  plainText: string | null;
  tags: string[] | null;
  updatedAt: Date;
}

interface NotebookListProps {
  notebooks: NotebookItem[];
}

export function NotebookList({ notebooks }: NotebookListProps) {
  if (notebooks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
        <p className="text-muted-foreground">No notebooks yet.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your first note to capture trading ideas and strategies.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {notebooks.map((notebook) => (
        <NotebookCard key={notebook.id} notebook={notebook} />
      ))}
    </div>
  );
}

function NotebookCard({ notebook }: { notebook: NotebookItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    startTransition(async () => {
      await deleteNotebook(notebook.id);
      setConfirmDelete(false);
    });
  }

  const preview = notebook.plainText
    ? notebook.plainText.length > 100
      ? notebook.plainText.slice(0, 100) + "..."
      : notebook.plainText
    : "No content";

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(notebook.updatedAt));

  return (
    <Card
      className="cursor-pointer transition-colors hover:bg-muted/50"
      onClick={() => router.push(`/notebook/${notebook.id}`)}
    >
      <CardHeader>
        <CardTitle className="truncate">{notebook.title}</CardTitle>
        <CardAction>
          <Button
            variant={confirmDelete ? "destructive" : "ghost"}
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            onBlur={() => setConfirmDelete(false)}
            disabled={isPending}
            aria-label="Delete notebook"
          >
            {confirmDelete ? "!" : "\u00d7"}
          </Button>
        </CardAction>
        <CardDescription>{formattedDate}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{preview}</p>
        {notebook.tags && notebook.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {notebook.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
