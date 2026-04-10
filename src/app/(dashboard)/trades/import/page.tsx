import { CsvUpload } from "@/components/trades/csv-upload";

export default function ImportTradesPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Import Trades</h1>
        <p className="text-muted-foreground mt-1">
          Import trades from your broker via CSV file.
        </p>
      </div>
      <CsvUpload />
    </div>
  );
}
