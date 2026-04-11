"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import {
  createAccountSchema,
  type CreateAccountInput,
} from "@/validations/account";
import { createAccount, updateAccount } from "@/actions/accounts";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AccountFormProps {
  account?: {
    id: string;
    name: string;
    broker: string;
    accountType: string;
    initialBalance: string;
    currency: string;
    targetProfit: string | null;
    maxDrawdown: string | null;
    challengeStartDate: string | null;
    challengeEndDate: string | null;
  };
}

export function AccountForm({ account }: AccountFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEditing = !!account;

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<CreateAccountInput>({
    resolver: zodResolver(createAccountSchema),
    defaultValues: {
      name: account?.name ?? "",
      broker: account?.broker ?? "",
      accountType:
        (account?.accountType as "live" | "paper" | "prop_firm") ?? "live",
      initialBalance: account?.initialBalance ?? "0",
      currency: account?.currency ?? "USD",
      targetProfit: account?.targetProfit ?? "",
      maxDrawdown: account?.maxDrawdown ?? "",
      challengeStartDate: account?.challengeStartDate ?? "",
      challengeEndDate: account?.challengeEndDate ?? "",
    },
  });

  const accountType = watch("accountType");

  function onSubmit(data: CreateAccountInput) {
    setServerError("");
    startTransition(async () => {
      try {
        if (isEditing) {
          await updateAccount(account.id, data);
        } else {
          await createAccount(data);
        }
        router.push("/accounts");
      } catch (err: any) {
        setServerError(err.message ?? "Failed to save account");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      {serverError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}
      <Card>
        <CardHeader>
          <CardTitle>
            {isEditing ? "Edit Account" : "New Trading Account"}
          </CardTitle>
          <CardDescription>
            {isEditing
              ? "Update your trading account details."
              : "Add a new trading account to track your performance across brokers."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Account Name</Label>
            <Input
              id="name"
              placeholder="e.g. Main Live Account, FTMO Challenge"
              {...register("name")}
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="broker">Broker</Label>
            <Input
              id="broker"
              placeholder="e.g. Interactive Brokers, TD Ameritrade"
              {...register("broker")}
              aria-invalid={!!errors.broker}
            />
            {errors.broker && (
              <p className="text-sm text-destructive">
                {errors.broker.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Account Type</Label>
            <Controller
              control={control}
              name="accountType"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="live">Live</SelectItem>
                    <SelectItem value="paper">Paper</SelectItem>
                    <SelectItem value="prop_firm">Prop Firm</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="initialBalance">Initial Balance</Label>
              <Input
                id="initialBalance"
                type="number"
                step="0.01"
                placeholder="10000"
                {...register("initialBalance")}
                aria-invalid={!!errors.initialBalance}
              />
              {errors.initialBalance && (
                <p className="text-sm text-destructive">
                  {errors.initialBalance.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                placeholder="USD"
                {...register("currency")}
                aria-invalid={!!errors.currency}
              />
              {errors.currency && (
                <p className="text-sm text-destructive">
                  {errors.currency.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {accountType === "prop_firm" && (
        <Card>
          <CardHeader>
            <CardTitle>Prop Firm Details</CardTitle>
            <CardDescription>
              Configure challenge parameters to track your progress.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="targetProfit">Target Profit</Label>
                <Input
                  id="targetProfit"
                  type="number"
                  step="0.01"
                  placeholder="e.g. 10000"
                  {...register("targetProfit")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxDrawdown">Max Drawdown</Label>
                <Input
                  id="maxDrawdown"
                  type="number"
                  step="0.01"
                  placeholder="e.g. 5000"
                  {...register("maxDrawdown")}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="challengeStartDate">Challenge Start Date</Label>
                <Input
                  id="challengeStartDate"
                  type="date"
                  {...register("challengeStartDate")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="challengeEndDate">Challenge End Date</Label>
                <Input
                  id="challengeEndDate"
                  type="date"
                  {...register("challengeEndDate")}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {isEditing ? "Update Account" : "Create Account"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/accounts")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
