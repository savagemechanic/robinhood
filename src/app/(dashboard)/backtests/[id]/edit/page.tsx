import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getBacktestById } from "@/db/queries/backtests";
import { getPlaybooks } from "@/actions/playbooks";
import { getAccounts } from "@/actions/accounts";
import { BacktestForm } from "@/components/backtests/backtest-form";

type Params = Promise<{ id: string }>;

export default async function EditBacktestPage({
  params,
}: {
  params: Params;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/sign-in");

  const { id } = await params;
  const [backtest, playbooks, accounts] = await Promise.all([
    getBacktestById(session.user.id, id),
    getPlaybooks(),
    getAccounts(),
  ]);

  if (!backtest) redirect("/backtests");

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Backtest</h1>
        <p className="text-muted-foreground mt-1">
          Update the configuration for this backtest session.
        </p>
      </div>
      <BacktestForm
        backtest={{
          id: backtest.id,
          name: backtest.name,
          description: backtest.description,
          playbookId: backtest.playbookId,
          accountId: backtest.accountId,
          assetType: backtest.assetType,
          instruments: backtest.instruments,
          startDate: backtest.startDate,
          endDate: backtest.endDate,
          startingBalance: backtest.startingBalance,
          status: backtest.status,
          notes: backtest.notes,
        }}
        playbooks={playbooks.map((p) => ({ id: p.id, name: p.name }))}
        accounts={accounts.map((a) => ({ id: a.id, name: a.name }))}
      />
    </div>
  );
}
