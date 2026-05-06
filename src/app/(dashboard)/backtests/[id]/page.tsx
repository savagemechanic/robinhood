import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import {
  getBacktestById,
  getBacktestTrades,
  getBacktestTradeRows,
  getBacktestEquityCurve,
} from "@/db/queries/backtests";
import { BacktestDetail } from "@/components/backtests/backtest-detail";

type Params = Promise<{ id: string }>;

export default async function BacktestPage({ params }: { params: Params }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/sign-in");

  const { id } = await params;
  const userId = session.user.id;

  const backtest = await getBacktestById(userId, id);
  if (!backtest) redirect("/backtests");

  const startingBalance = parseFloat(backtest.startingBalance) || 0;
  const [trades, tradeRows, equityCurve] = await Promise.all([
    getBacktestTrades(userId, id),
    getBacktestTradeRows(userId, id),
    getBacktestEquityCurve(userId, id, startingBalance),
  ]);

  return (
    <BacktestDetail
      backtest={backtest}
      trades={trades}
      tradeRows={tradeRows}
      equityCurve={equityCurve}
    />
  );
}
