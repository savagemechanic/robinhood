import { z } from "zod";

export const createGoalSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  metric: z.enum([
    "win_rate",
    "profit_factor",
    "max_trades",
    "min_r_multiple",
    "max_drawdown",
    "net_pnl",
    "custom",
  ]),
  targetValue: z.string().min(1, "Target value is required"),
  period: z.enum(["daily", "weekly", "monthly", "quarterly", "yearly"]),
});
export type CreateGoalInput = z.infer<typeof createGoalSchema>;

export const createRuleSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: z.string().optional(),
});
export type CreateRuleInput = z.infer<typeof createRuleSchema>;

export const logProgressSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  rulesFollowed: z.record(z.string(), z.boolean()),
  notes: z.string().optional(),
});
export type LogProgressInput = z.infer<typeof logProgressSchema>;
