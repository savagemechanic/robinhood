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

interface PlaybookDetailProps {
  playbook: {
    id: string;
    name: string;
    description: string | null;
    entryCriteria: string | null;
    exitRules: string | null;
    positionSizing: string | null;
    riskRules: string | null;
    tradeCount: number;
  };
}

export function PlaybookDetail({ playbook }: PlaybookDetailProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");

  function handleDelete() {
    setServerError("");
    startTransition(async () => {
      try {
        await deletePlaybook(playbook.id);
        router.push("/playbooks");
      } catch (err: any) {
        setServerError(err.message ?? "Failed to delete playbook");
      }
    });
  }

  const sections = [
    { title: "Description", content: playbook.description },
    { title: "Entry Criteria", content: playbook.entryCriteria },
    { title: "Exit Rules", content: playbook.exitRules },
    { title: "Position Sizing", content: playbook.positionSizing },
    { title: "Risk Rules", content: playbook.riskRules },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {playbook.name}
          </h1>
          <div className="mt-2">
            <Badge variant="secondary">
              {playbook.tradeCount}{" "}
              {playbook.tradeCount === 1 ? "trade" : "trades"}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            render={<Link href={`/playbooks/${playbook.id}/edit`} />}
          >
            <Pencil />
            Edit
          </Button>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button variant="destructive" size="sm" />}>
              <Trash2 />
              Delete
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
                  disabled={isPending}
                  onClick={handleDelete}
                >
                  {isPending ? "Deleting..." : "Delete"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {serverError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}

      {sections.map((section) => (
        <Card key={section.title}>
          <CardHeader>
            <CardTitle>{section.title}</CardTitle>
          </CardHeader>
          <CardContent>
            {section.content ? (
              <p className="text-sm whitespace-pre-wrap">{section.content}</p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                Not specified
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
