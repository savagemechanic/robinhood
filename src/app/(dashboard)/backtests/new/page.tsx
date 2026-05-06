import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getPlaybooks } from "@/actions/playbooks";
import { getAccounts } from "@/actions/accounts";
import { BacktestForm } from "@/components/backtests/backtest-form";

export default async function NewBacktestPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/sign-in");

  const [playbooks, accounts] = await Promise.all([
    getPlaybooks(),
    getAccounts(),
  ]);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Backtest</h1>
        <p className="text-muted-foreground mt-1">
          Configure a backtest session to log hypothetical trades.
        </p>
      </div>
      <BacktestForm
        playbooks={playbooks.map((p) => ({ id: p.id, name: p.name }))}
        accounts={accounts.map((a) => ({ id: a.id, name: a.name }))}
      />
    </div>
  );
}
