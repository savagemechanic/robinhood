"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Pencil, Trash2, Star } from "lucide-react";

import { deleteAccount, setDefaultAccount } from "@/actions/accounts";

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
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

interface Account {
  id: string;
  name: string;
  broker: string;
  accountType: string;
  initialBalance: string;
  currency: string;
  isDefault: string;
  tradeCount: number;
  targetProfit: string | null;
  maxDrawdown: string | null;
  challengeStartDate: string | null;
  challengeEndDate: string | null;
}

interface AccountListProps {
  accounts: Account[];
}

const accountTypeBadge: Record<string, { label: string; className: string }> = {
  live: {
    label: "Live",
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  paper: {
    label: "Paper",
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  prop_firm: {
    label: "Prop Firm",
    className: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
};

function formatCurrency(value: string, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function PropFirmProgress({ account }: { account: Account }) {
  if (!account.targetProfit) return null;

  const drawdown = account.maxDrawdown ? Number(account.maxDrawdown) : null;

  return (
    <div className="space-y-2 border-t pt-3 mt-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Target Profit</span>
        <span>{formatCurrency(account.targetProfit, account.currency)}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-purple-500 transition-all"
          style={{ width: "0%" }}
        />
      </div>
      {drawdown !== null && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Max Drawdown</span>
          <span className="text-destructive">
            {formatCurrency(account.maxDrawdown!, account.currency)}
          </span>
        </div>
      )}
      {(account.challengeStartDate || account.challengeEndDate) && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Challenge Period</span>
          <span>
            {account.challengeStartDate ?? "?"} &mdash;{" "}
            {account.challengeEndDate ?? "?"}
          </span>
        </div>
      )}
    </div>
  );
}

export function AccountList({ accounts }: AccountListProps) {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      try {
        await deleteAccount(deleteTarget.id);
        setDeleteTarget(null);
        router.refresh();
      } catch (error) {
        alert(
          error instanceof Error ? error.message : "Failed to delete account"
        );
        setDeleteTarget(null);
      }
    });
  }

  function handleSetDefault(id: string) {
    startTransition(async () => {
      try {
        await setDefaultAccount(id);
        router.refresh();
      } catch (error) {
        alert(
          error instanceof Error ? error.message : "Failed to set default account"
        );
      }
    });
  }

  if (accounts.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground">
            No trading accounts yet. Create your first account to start tracking
            your performance.
          </p>
          <Button className="mt-4" render={<Link href="/accounts/new" />}>
            Create Account
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((account) => {
          const badge = accountTypeBadge[account.accountType] ?? {
            label: account.accountType,
            className: "",
          };

          return (
            <Card key={account.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {account.name}
                  {account.isDefault === "true" && (
                    <Badge variant="secondary" className="text-xs font-normal">
                      Default
                    </Badge>
                  )}
                </CardTitle>
                <CardAction>
                  <Badge variant="outline" className={badge.className}>
                    {badge.label}
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-y-2 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Broker</p>
                    <p className="font-medium">{account.broker}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Trades</p>
                    <p className="font-medium">{account.tradeCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">
                      Initial Balance
                    </p>
                    <p className="font-medium">
                      {formatCurrency(
                        account.initialBalance,
                        account.currency
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Currency</p>
                    <p className="font-medium">{account.currency}</p>
                  </div>
                </div>

                {account.accountType === "prop_firm" && (
                  <PropFirmProgress account={account} />
                )}

                <div className="flex items-center gap-2 pt-2 border-t">
                  {account.isDefault !== "true" && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleSetDefault(account.id)}
                      disabled={isPending}
                    >
                      <Star className="mr-1 h-3 w-3" />
                      Set Default
                    </Button>
                  )}
                  <div className="flex-1" />
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    render={<Link href={`/accounts/${account.id}`} />}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setDeleteTarget(account)}
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Account</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.name}</strong>? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending && <Loader2 className="animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
