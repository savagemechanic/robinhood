"use client";

import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import { DailyChecklist } from "./daily-checklist";
import { GoalManager } from "./goal-manager";
import { RuleManager } from "./rule-manager";

type Goal = {
  id: string;
  name: string;
  metric: string;
  targetValue: string;
  period: string;
  isActive: boolean;
  createdAt: Date;
};

type Rule = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
};

type ProgressLog = {
  id: string;
  date: string;
  rulesFollowed: Record<string, boolean> | null;
  notes: string | null;
};

interface ProgressContentProps {
  goals: Goal[];
  rules: Rule[];
  recentLogs: ProgressLog[];
  streak: number;
}

export function ProgressContent({
  goals,
  rules,
  recentLogs,
  streak,
}: ProgressContentProps) {
  const activeRules = rules.filter((r) => r.isActive);

  return (
    <Tabs defaultValue="daily">
      <TabsList>
        <TabsTrigger value="daily">Daily Check</TabsTrigger>
        <TabsTrigger value="goals">Goals</TabsTrigger>
        <TabsTrigger value="rules">Rules</TabsTrigger>
      </TabsList>

      <TabsContent value="daily">
        <DailyChecklist
          activeRules={activeRules}
          recentLogs={recentLogs}
          streak={streak}
        />
      </TabsContent>

      <TabsContent value="goals">
        <GoalManager initialGoals={goals} />
      </TabsContent>

      <TabsContent value="rules">
        <RuleManager initialRules={rules} />
      </TabsContent>
    </Tabs>
  );
}
