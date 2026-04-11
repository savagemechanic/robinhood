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
  Target,
} from "lucide-react";

import {
  createGoalSchema,
  type CreateGoalInput,
} from "@/validations/progress";
import {
  createGoal,
  updateGoal,
  deleteGoal,
  toggleGoal,
} from "@/actions/progress";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

type Goal = {
  id: string;
  name: string;
  metric: string;
  targetValue: string;
  period: string;
  isActive: boolean;
  createdAt: Date;
};

const METRIC_LABELS: Record<string, string> = {
  win_rate: "Win Rate",
  profit_factor: "Profit Factor",
  max_trades: "Max Trades",
  min_r_multiple: "Min R-Multiple",
  max_drawdown: "Max Drawdown",
  net_pnl: "Net P&L",
  custom: "Custom",
};

const PERIOD_LABELS: Record<string, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
};

interface GoalManagerProps {
  initialGoals: Goal[];
}

export function GoalManager({ initialGoals }: GoalManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateGoalInput>({
    resolver: zodResolver(createGoalSchema),
    defaultValues: {
      name: "",
      metric: "win_rate",
      targetValue: "",
      period: "daily",
    },
  });

  const currentMetric = watch("metric");
  const currentPeriod = watch("period");

  function openCreate() {
    setEditingGoal(null);
    reset({ name: "", metric: "win_rate", targetValue: "", period: "daily" });
    setDialogOpen(true);
  }

  function openEdit(goal: Goal) {
    setEditingGoal(goal);
    reset({
      name: goal.name,
      metric: goal.metric as CreateGoalInput["metric"],
      targetValue: goal.targetValue,
      period: goal.period as CreateGoalInput["period"],
    });
    setDialogOpen(true);
  }

  function onSubmit(data: CreateGoalInput) {
    startTransition(async () => {
      try {
        if (editingGoal) {
          await updateGoal(editingGoal.id, data);
        } else {
          await createGoal(data);
        }
        setDialogOpen(false);
        reset();
        router.refresh();
      } catch (err: any) {
        alert(err.message ?? "Failed to save goal");
      }
    });
  }

  function handleToggle(id: string) {
    startTransition(async () => {
      try {
        await toggleGoal(id);
        router.refresh();
      } catch (err: any) {
        alert(err.message ?? "Failed to toggle goal");
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      try {
        await deleteGoal(id);
        router.refresh();
      } catch (err: any) {
        alert(err.message ?? "Failed to delete goal");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Trading Goals</h3>
          <p className="text-sm text-muted-foreground">
            Set performance targets to track your progress.
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={<Button size="sm" onClick={openCreate} />}
          >
            <Plus className="size-4" />
            Add Goal
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit(onSubmit)}>
              <DialogHeader>
                <DialogTitle>
                  {editingGoal ? "Edit Goal" : "New Goal"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="goal-name">Name</Label>
                  <Input
                    id="goal-name"
                    placeholder="e.g. Achieve 60% win rate"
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
                  <Label>Metric</Label>
                  <Select
                    value={currentMetric}
                    onValueChange={(val) =>
                      setValue("metric", val as CreateGoalInput["metric"])
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(METRIC_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goal-target">Target Value</Label>
                  <Input
                    id="goal-target"
                    placeholder="e.g. 60"
                    {...register("targetValue")}
                    aria-invalid={!!errors.targetValue}
                  />
                  {errors.targetValue && (
                    <p className="text-sm text-destructive">
                      {errors.targetValue.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Period</Label>
                  <Select
                    value={currentPeriod}
                    onValueChange={(val) =>
                      setValue("period", val as CreateGoalInput["period"])
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PERIOD_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="animate-spin" />}
                  {editingGoal ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {initialGoals.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
            <Target className="size-10 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              No goals yet. Add your first trading goal to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {initialGoals.map((goal) => (
            <Card key={goal.id} size="sm">
              <CardContent className="flex items-center gap-4">
                <Switch
                  checked={goal.isActive}
                  onCheckedChange={() => handleToggle(goal.id)}
                  size="sm"
                  disabled={isPending}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-medium text-sm ${
                      !goal.isActive ? "text-muted-foreground line-through" : ""
                    }`}
                  >
                    {goal.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {METRIC_LABELS[goal.metric] ?? goal.metric}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Target: {goal.targetValue}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {PERIOD_LABELS[goal.period] ?? goal.period}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => openEdit(goal)}
                    disabled={isPending}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleDelete(goal.id)}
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
