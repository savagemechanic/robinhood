"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import {
  createBacktestSchema,
  type CreateBacktestInput,
} from "@/validations/backtest";
import { createBacktest, updateBacktest } from "@/actions/backtests";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

type AssetType = "stock" | "option" | "future" | "forex" | "crypto";
type BacktestStatus = "in_progress" | "completed" | "archived";

interface BacktestFormProps {
  backtest?: {
    id: string;
    name: string;
    description: string | null;
    playbookId: string | null;
    accountId: string | null;
    assetType: string | null;
    instruments: string | null;
    startDate: string | null;
    endDate: string | null;
    startingBalance: string;
    status: BacktestStatus;
    notes: string | null;
  };
  playbooks: Array<{ id: string; name: string }>;
  accounts: Array<{ id: string; name: string }>;
}

const NONE = "__none__";

export function BacktestForm({
  backtest,
  playbooks,
  accounts,
}: BacktestFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");
  const isEditing = !!backtest;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateBacktestInput>({
    resolver: zodResolver(createBacktestSchema),
    defaultValues: {
      name: backtest?.name ?? "",
      description: backtest?.description ?? "",
      playbookId: backtest?.playbookId ?? "",
      accountId: backtest?.accountId ?? "",
      assetType: (backtest?.assetType as AssetType) ?? undefined,
      instruments: backtest?.instruments ?? "",
      startDate: backtest?.startDate ?? "",
      endDate: backtest?.endDate ?? "",
      startingBalance: backtest?.startingBalance ?? "10000",
      status: backtest?.status ?? "in_progress",
      notes: backtest?.notes ?? "",
    },
  });

  const playbookId = watch("playbookId");
  const accountId = watch("accountId");
  const assetType = watch("assetType");
  const status = watch("status");

  function onSubmit(data: CreateBacktestInput) {
    setServerError("");
    startTransition(async () => {
      try {
        if (isEditing) {
          await updateBacktest(backtest.id, data);
          router.push(`/backtests/${backtest.id}`);
        } else {
          const result = await createBacktest(data);
          router.push(`/backtests/${result.id}`);
        }
      } catch (err: any) {
        setServerError(err.message ?? "Operation failed");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Backtest" : "New Backtest"}</CardTitle>
          <CardDescription>
            Set up a backtest session to log hypothetical trades and measure
            strategy performance in isolation from your live trading data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="e.g. ORB strategy on NQ — Q1 2026"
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
              placeholder="What you're testing and why..."
              {...register("description")}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Playbook</Label>
              <Select
                value={playbookId || NONE}
                onValueChange={(v) =>
                  setValue("playbookId", !v || v === NONE ? "" : v, {
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {playbooks.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Linked Account</Label>
              <Select
                value={accountId || NONE}
                onValueChange={(v) =>
                  setValue("accountId", !v || v === NONE ? "" : v, {
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {accounts.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scope</CardTitle>
          <CardDescription>
            Define what market and time period you're testing.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Asset Type</Label>
              <Select
                value={assetType ?? NONE}
                onValueChange={(v) =>
                  setValue(
                    "assetType",
                    !v || v === NONE ? undefined : (v as AssetType),
                    { shouldDirty: true }
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Any</SelectItem>
                  <SelectItem value="stock">Stock</SelectItem>
                  <SelectItem value="option">Option</SelectItem>
                  <SelectItem value="future">Future</SelectItem>
                  <SelectItem value="forex">Forex</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="instruments">Instruments</Label>
              <Input
                id="instruments"
                placeholder="e.g. NQ, ES, AAPL, TSLA"
                {...register("instruments")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                {...register("startDate")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input id="endDate" type="date" {...register("endDate")} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Capital & Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startingBalance">Starting Balance</Label>
              <Input
                id="startingBalance"
                type="number"
                step="any"
                placeholder="10000"
                {...register("startingBalance")}
              />
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => {
                  if (!v) return;
                  setValue("status", v as BacktestStatus, {
                    shouldDirty: true,
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Hypotheses, observations, things to verify..."
              {...register("notes")}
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
          {isEditing ? "Update Backtest" : "Create Backtest"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/backtests")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
