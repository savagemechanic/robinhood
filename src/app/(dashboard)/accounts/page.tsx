import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";

import { auth } from "@/lib/auth";
import { getAccounts } from "@/actions/accounts";
import { AccountList } from "@/components/accounts/account-list";
import { Button } from "@/components/ui/button";

export default async function AccountsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const accounts = await getAccounts();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Trading Accounts
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your trading accounts across different brokers.
          </p>
        </div>
        <Button render={<Link href="/accounts/new" />}>
          <Plus className="mr-2 h-4 w-4" /> New Account
        </Button>
      </div>

      <AccountList accounts={accounts} />
    </div>
  );
}
