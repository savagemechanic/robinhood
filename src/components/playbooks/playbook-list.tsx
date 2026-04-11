"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";

import { deletePlaybook } from "@/actions/playbooks";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

interface PlaybookListProps {
  playbooks: Array<{
    id: string;
    name: string;
    description: string | null;
    tradeCount: number;
  }>;
}

export function PlaybookList({ playbooks }: PlaybookListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleDelete(id: string) {
    setDeletingId(id);
    startTransition(async () => {
      try {
        await deletePlaybook(id);
        setDeletingId(null);
        router.refresh();
      } catch (err: any) {
        setDeletingId(null);
        alert(err.message ?? "Failed to delete playbook");
      }
    });
  }

  if (playbooks.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground">No playbooks yet.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Create your first playbook to start documenting your trading
            strategies.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {playbooks.map((playbook) => (
        <Card key={playbook.id} className="flex flex-col">
          <CardHeader>
            <CardTitle>
              <Link
                href={`/playbooks/${playbook.id}`}
                className="hover:underline"
              >
                {playbook.name}
              </Link>
            </CardTitle>
            <CardAction className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-xs"
                render={<Link href={`/playbooks/${playbook.id}/edit`} />}
              >
                <Pencil />
                <span className="sr-only">Edit</span>
              </Button>

              <Dialog>
                <DialogTrigger
                  render={
                    <Button variant="ghost" size="icon-xs" />
                  }
                >
                  <Trash2 className="text-destructive" />
                  <span className="sr-only">Delete</span>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Delete Playbook</DialogTitle>
                  </DialogHeader>
                  <p className="text-sm text-muted-foreground">
                    Are you sure you want to delete{" "}
                    <span className="font-medium text-foreground">
                      {playbook.name}
                    </span>
                    ? This action cannot be undone.
                  </p>
                  <DialogFooter>
                    <DialogClose render={<Button variant="outline" />}>
                      Cancel
                    </DialogClose>
                    <Button
                      variant="destructive"
                      disabled={isPending && deletingId === playbook.id}
                      onClick={() => handleDelete(playbook.id)}
                    >
                      {isPending && deletingId === playbook.id
                        ? "Deleting..."
                        : "Delete"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardAction>
          </CardHeader>
          <CardContent className="flex-1">
            {playbook.description ? (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {playbook.description}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No description
              </p>
            )}
          </CardContent>
          <CardContent className="pt-0">
            <Badge variant="secondary">
              {playbook.tradeCount}{" "}
              {playbook.tradeCount === 1 ? "trade" : "trades"}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
