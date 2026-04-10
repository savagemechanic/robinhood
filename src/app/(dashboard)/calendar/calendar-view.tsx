"use client";

import { useCallback } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MonthGrid } from "@/components/calendar/month-grid";
import { YearHeatmap } from "@/components/calendar/year-heatmap";
import { fetchMonthlyPnl, fetchYearlyPnl, fetchDayTrades } from "./actions";
import type { DailyPnlRow, DayTrade } from "@/db/queries/calendar";

type CalendarViewProps = {
  initialMonthlyData: DailyPnlRow[];
  initialYearlyData: DailyPnlRow[];
  initialYear: number;
  initialMonth: number;
  userId: string;
};

export function CalendarView({
  initialMonthlyData,
  initialYearlyData,
  initialYear,
  initialMonth,
}: CalendarViewProps) {
  const handleMonthChange = useCallback(
    async (year: number, month: number): Promise<DailyPnlRow[]> => {
      return fetchMonthlyPnl(year, month);
    },
    []
  );

  const handleYearChange = useCallback(
    async (year: number): Promise<DailyPnlRow[]> => {
      return fetchYearlyPnl(year);
    },
    []
  );

  const handleDayClick = useCallback(
    async (date: string): Promise<DayTrade[]> => {
      return fetchDayTrades(date);
    },
    []
  );

  return (
    <Tabs defaultValue="monthly">
      <TabsList>
        <TabsTrigger value="monthly">Monthly</TabsTrigger>
        <TabsTrigger value="yearly">Yearly</TabsTrigger>
      </TabsList>

      <TabsContent value="monthly">
        <MonthGrid
          initialData={initialMonthlyData}
          initialYear={initialYear}
          initialMonth={initialMonth}
          onMonthChange={handleMonthChange}
          onDayClick={handleDayClick}
        />
      </TabsContent>

      <TabsContent value="yearly">
        <YearHeatmap
          initialData={initialYearlyData}
          initialYear={initialYear}
          onYearChange={handleYearChange}
        />
      </TabsContent>
    </Tabs>
  );
}
