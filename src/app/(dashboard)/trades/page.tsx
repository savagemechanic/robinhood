import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Upload } from "lucide-react";
import { auth } from "@/lib/auth";
import { getTradesForUser, getTradeCount } from "@/db/queries/trades";
import { TradeTable } from "@/components/trades/trade-table";
import { Button } from "@/components/ui/button";

export default async function TradesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1"));
  const pageSize = 50;

  const [trades, totalCount] = await Promise.all([
    getTradesForUser(session.user.id, {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    }),
    getTradeCount(session.user.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trade Log</h1>
          <p className="text-muted-foreground mt-1">
            View and manage all your trades.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/trades/import" />}>
            <Upload className="mr-2 h-4 w-4" /> Import CSV
          </Button>
          <Button render={<Link href="/trades/new" />}>
            <Plus className="mr-2 h-4 w-4" /> Add Trade
          </Button>
        </div>
      </div>

      <TradeTable
        trades={trades}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
      />
    </div>
  );
}
