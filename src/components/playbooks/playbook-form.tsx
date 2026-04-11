"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import {
  createPlaybookSchema,
  type CreatePlaybookInput,
} from "@/validations/playbook";
import { createPlaybook, updatePlaybook } from "@/actions/playbooks";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

interface PlaybookFormProps {
  playbook?: {
    id: string;
    name: string;
    description: string | null;
    entryCriteria: string | null;
    exitRules: string | null;
    positionSizing: string | null;
    riskRules: string | null;
  };
}

export function PlaybookForm({ playbook }: PlaybookFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");
  const isEditing = !!playbook;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreatePlaybookInput>({
    resolver: zodResolver(createPlaybookSchema),
    defaultValues: {
      name: playbook?.name ?? "",
      description: playbook?.description ?? "",
      entryCriteria: playbook?.entryCriteria ?? "",
      exitRules: playbook?.exitRules ?? "",
      positionSizing: playbook?.positionSizing ?? "",
      riskRules: playbook?.riskRules ?? "",
    },
  });

  function onSubmit(data: CreatePlaybookInput) {
    setServerError("");
    startTransition(async () => {
      try {
        if (isEditing) {
          await updatePlaybook(playbook.id, data);
        } else {
          await createPlaybook(data);
        }
        router.push("/playbooks");
      } catch (err: any) {
        setServerError(err.message ?? "Operation failed");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Playbook" : "New Playbook"}</CardTitle>
          <CardDescription>
            Define your trading strategy with clear entry, exit, and risk rules.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="e.g. Breakout Scalp, Mean Reversion"
              {...register("name")}
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief overview of this strategy..."
              {...register("description")}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Strategy Rules</CardTitle>
          <CardDescription>
            Document the rules that define when and how you trade this setup.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="entryCriteria">Entry Criteria</Label>
            <Textarea
              id="entryCriteria"
              placeholder="Describe your entry criteria..."
              {...register("entryCriteria")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="exitRules">Exit Rules</Label>
            <Textarea
              id="exitRules"
              placeholder="Define your exit rules and targets..."
              {...register("exitRules")}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Risk Management</CardTitle>
          <CardDescription>
            Set your position sizing and risk parameters.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="positionSizing">Position Sizing</Label>
            <Textarea
              id="positionSizing"
              placeholder="How do you size your positions..."
              {...register("positionSizing")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="riskRules">Risk Rules</Label>
            <Textarea
              id="riskRules"
              placeholder="Max loss per trade, daily loss limits..."
              {...register("riskRules")}
            />
          </div>
        </CardContent>
      </Card>

      {serverError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {isEditing ? "Update Playbook" : "Create Playbook"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/playbooks")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
