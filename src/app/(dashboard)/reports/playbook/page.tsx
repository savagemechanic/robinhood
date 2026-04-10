import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { getPlaybookReport } from "@/db/queries/reports";
import { PlaybookReportContent } from "@/components/reports/playbook-report";
import { Button } from "@/components/ui/button";

export default async function PlaybookReportPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const data = await getPlaybookReport(session.user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" render={<Link href="/reports" />}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Playbook Report
          </h1>
          <p className="text-muted-foreground mt-1">
            Compare performance across your trading playbooks.
          </p>
        </div>
      </div>

      <PlaybookReportContent data={data} />
    </div>
  );
}
