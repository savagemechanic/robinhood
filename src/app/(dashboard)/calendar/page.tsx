import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDailyPnl, getYearlyPnl } from "@/db/queries/calendar";
import { CalendarView } from "./calendar-view";

export default async function CalendarPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const [monthlyData, yearlyData] = await Promise.all([
    getDailyPnl(userId, year, month),
    getYearlyPnl(userId, year),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
        <p className="text-muted-foreground mt-1">
          Visualize your trading performance over time.
        </p>
      </div>

      <CalendarView
        initialMonthlyData={monthlyData}
        initialYearlyData={yearlyData}
        initialYear={year}
        initialMonth={month}
        userId={userId}
      />
    </div>
  );
}
