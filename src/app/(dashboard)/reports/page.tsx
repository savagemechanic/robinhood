import Link from "next/link";
import {
  BarChart3,
  Clock,
  Tag,
  ShieldAlert,
  BookOpen,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

const reports = [
  {
    title: "Symbol",
    description: "P&L breakdown by ticker symbol. See which instruments perform best.",
    href: "/reports/symbol",
    icon: BarChart3,
  },
  {
    title: "Day & Time",
    description: "Analyze performance by day of week and hour of day.",
    href: "/reports/day-time",
    icon: Clock,
  },
  {
    title: "Tags",
    description: "Performance grouped by your custom tags and setups.",
    href: "/reports/tags",
    icon: Tag,
  },
  {
    title: "Risk",
    description: "R-multiple distribution, drawdown curve, and risk metrics.",
    href: "/reports/risk",
    icon: ShieldAlert,
  },
  {
    title: "Playbook",
    description: "Compare results across your trading playbooks.",
    href: "/reports/playbook",
    icon: BookOpen,
  },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground mt-1">
          Deep-dive analytics to improve your trading edge.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((report) => (
          <Link key={report.href} href={report.href}>
            <Card className="h-full transition-colors hover:bg-muted/50 cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <report.icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle>{report.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>{report.description}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
