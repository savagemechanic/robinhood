"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Plus,
  Pencil,
  Trash2,
  ScrollText,
} from "lucide-react";

import {
  createRuleSchema,
  type CreateRuleInput,
} from "@/validations/progress";
import {
  createRule,
  updateRule,
  deleteRule,
  toggleRule,
} from "@/actions/progress";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

type Rule = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
};

interface RuleManagerProps {
  initialRules: Rule[];
}

export function RuleManager({ initialRules }: RuleManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateRuleInput>({
    resolver: zodResolver(createRuleSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  function openCreate() {
    setEditingRule(null);
    reset({ name: "", description: "" });
    setDialogOpen(true);
  }

  function openEdit(rule: Rule) {
    setEditingRule(rule);
    reset({ name: rule.name, description: rule.description ?? "" });
    setDialogOpen(true);
  }

  function onSubmit(data: CreateRuleInput) {
    startTransition(async () => {
      try {
        if (editingRule) {
          await updateRule(editingRule.id, data);
        } else {
          await createRule(data);
        }
        setDialogOpen(false);
        reset();
        router.refresh();
      } catch (err: any) {
        alert(err.message ?? "Failed to save rule");
      }
    });
  }

  function handleToggle(id: string) {
    startTransition(async () => {
      try {
        await toggleRule(id);
        router.refresh();
      } catch (err: any) {
        alert(err.message ?? "Failed to toggle rule");
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      try {
        await deleteRule(id);
        router.refresh();
      } catch (err: any) {
        alert(err.message ?? "Failed to delete rule");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Trading Rules</h3>
          <p className="text-sm text-muted-foreground">
            Define rules to follow each trading day. Track your discipline.
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={<Button size="sm" onClick={openCreate} />}
          >
            <Plus className="size-4" />
            Add Rule
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit(onSubmit)}>
              <DialogHeader>
                <DialogTitle>
                  {editingRule ? "Edit Rule" : "New Rule"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="rule-name">Name</Label>
                  <Input
                    id="rule-name"
                    placeholder="e.g. Wait for confirmation before entering"
                    {...register("name")}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rule-description">
                    Description{" "}
                    <span className="text-muted-foreground font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Textarea
                    id="rule-description"
                    placeholder="Additional details about this rule..."
                    {...register("description")}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="animate-spin" />}
                  {editingRule ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {initialRules.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
            <ScrollText className="size-10 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              No rules yet. Add trading rules you want to follow daily.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {initialRules.map((rule) => (
            <Card key={rule.id} size="sm">
              <CardContent className="flex items-center gap-4">
                <Switch
                  checked={rule.isActive}
                  onCheckedChange={() => handleToggle(rule.id)}
                  size="sm"
                  disabled={isPending}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-medium text-sm ${
                      !rule.isActive
                        ? "text-muted-foreground line-through"
                        : ""
                    }`}
                  >
                    {rule.name}
                  </p>
                  {rule.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {rule.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => openEdit(rule)}
                    disabled={isPending}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleDelete(rule.id)}
                    disabled={isPending}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
