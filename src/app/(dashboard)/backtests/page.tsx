import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";

import { auth } from "@/lib/auth";
import { getBacktestsForUser } from "@/db/queries/backtests";
import { BacktestsList } from "@/components/backtests/backtests-list";
import { Button } from "@/components/ui/button";

export default async function BacktestsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/sign-in");

  const backtests = await getBacktestsForUser(session.user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Backtests</h1>
          <p className="text-muted-foreground mt-1">
            Run hypothetical trade sessions to validate strategies without
            polluting your live journal.
          </p>
        </div>
        <Button render={<Link href="/backtests/new" />}>
          <Plus />
          New Backtest
        </Button>
      </div>
      <BacktestsList backtests={backtests} />
    </div>
  );
}
