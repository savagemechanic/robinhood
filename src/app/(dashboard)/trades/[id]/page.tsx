import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getTradeById } from "@/db/queries/trades";
import { TradeDetail } from "@/components/trades/trade-detail";

export default async function TradeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const trade = await getTradeById(session.user.id, id);

  if (!trade) notFound();

  return <TradeDetail trade={trade as any} />;
}
