import { TradeForm } from "@/components/trades/trade-form";

export default function NewTradePage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add Trade</h1>
        <p className="text-muted-foreground mt-1">
          Manually log a new trade.
        </p>
      </div>
      <TradeForm />
    </div>
  );
}
