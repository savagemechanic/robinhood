import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { getDayTimeReport } from "@/db/queries/reports";
import { DayTimeReportContent } from "@/components/reports/day-time-report";
import { Button } from "@/components/ui/button";

export default async function DayTimeReportPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const data = await getDayTimeReport(session.user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" render={<Link href="/reports" />}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Day &amp; Time Report
          </h1>
          <p className="text-muted-foreground mt-1">
            Analyze P&amp;L by day of week and hour of day.
          </p>
        </div>
      </div>

      <DayTimeReportContent
        byDayOfWeek={data.byDayOfWeek}
        byHour={data.byHour}
      />
    </div>
  );
}
