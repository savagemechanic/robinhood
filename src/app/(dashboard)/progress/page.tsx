import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getGoals,
  getRules,
  getProgressLogs,
  getStreak,
} from "@/actions/progress";
import { ProgressContent } from "@/components/progress/progress-content";

export default async function ProgressPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const [goals, rules, recentLogs, streak] = await Promise.all([
    getGoals(),
    getRules(),
    getProgressLogs(7),
    getStreak(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Progress</h1>
        <p className="text-muted-foreground mt-1">
          Track your goals, follow your rules, and build discipline.
        </p>
      </div>

      <div className="max-w-2xl">
        <ProgressContent
          goals={goals}
          rules={rules}
          recentLogs={recentLogs}
          streak={streak}
        />
      </div>
    </div>
  );
}
