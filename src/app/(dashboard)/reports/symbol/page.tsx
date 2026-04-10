import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { getSymbolReport } from "@/db/queries/reports";
import { SymbolReportContent } from "@/components/reports/symbol-report";
import { Button } from "@/components/ui/button";

export default async function SymbolReportPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const data = await getSymbolReport(session.user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" render={<Link href="/reports" />}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Symbol Report</h1>
          <p className="text-muted-foreground mt-1">
            Performance breakdown by trading symbol.
          </p>
        </div>
      </div>

      <SymbolReportContent data={data} />
    </div>
  );
}
