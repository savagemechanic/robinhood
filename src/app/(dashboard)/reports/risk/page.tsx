import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { getRiskReport } from "@/db/queries/reports";
import { RiskReportContent } from "@/components/reports/risk-report";
import { Button } from "@/components/ui/button";

export default async function RiskReportPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const data = await getRiskReport(session.user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" render={<Link href="/reports" />}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Risk Report</h1>
          <p className="text-muted-foreground mt-1">
            R-multiple distribution, drawdown analysis, and risk metrics.
          </p>
        </div>
      </div>

      <RiskReportContent
        rMultipleDistribution={data.rMultipleDistribution}
        avgRMultiple={data.avgRMultiple}
        drawdownCurve={data.drawdownCurve}
      />
    </div>
  );
}
