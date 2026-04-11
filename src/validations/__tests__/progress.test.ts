import { describe, it, expect } from "vitest";
import { createGoalSchema, createRuleSchema, logProgressSchema } from "@/validations/progress";

describe("createGoalSchema", () => {
  const validGoal = {
    name: "Hit 60% win rate",
    metric: "win_rate" as const,
    targetValue: "60",
    period: "monthly" as const,
  };

  it("accepts valid goal", () => {
    const result = createGoalSchema.parse(validGoal);
    expect(result.name).toBe("Hit 60% win rate");
    expect(result.metric).toBe("win_rate");
  });

  it("name is required: rejects empty string", () => {
    const result = createGoalSchema.safeParse({ ...validGoal, name: "" });
    expect(result.success).toBe(false);
  });

  it("name max 200 chars", () => {
    const result = createGoalSchema.safeParse({ ...validGoal, name: "a".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("name at exactly 200 chars is valid", () => {
    const result = createGoalSchema.parse({ ...validGoal, name: "a".repeat(200) });
    expect(result.name).toHaveLength(200);
  });

  it.each([
    "win_rate",
    "profit_factor",
    "max_trades",
    "min_r_multiple",
    "max_drawdown",
    "net_pnl",
    "custom",
  ] as const)("metric accepts '%s'", (metric) => {
    const result = createGoalSchema.parse({ ...validGoal, metric });
    expect(result.metric).toBe(metric);
  });

  it("metric rejects invalid value", () => {
    const result = createGoalSchema.safeParse({ ...validGoal, metric: "sharpe_ratio" });
    expect(result.success).toBe(false);
  });

  it("targetValue is required: rejects empty string", () => {
    const result = createGoalSchema.safeParse({ ...validGoal, targetValue: "" });
    expect(result.success).toBe(false);
  });

  it.each(["daily", "weekly", "monthly", "quarterly", "yearly"] as const)(
    "period accepts '%s'",
    (period) => {
      const result = createGoalSchema.parse({ ...validGoal, period });
      expect(result.period).toBe(period);
    }
  );

  it("period rejects invalid value", () => {
    const result = createGoalSchema.safeParse({ ...validGoal, period: "biweekly" });
    expect(result.success).toBe(false);
  });
});

describe("createRuleSchema", () => {
  it("accepts valid rule with name", () => {
    const result = createRuleSchema.parse({ name: "No revenge trading" });
    expect(result.name).toBe("No revenge trading");
  });

  it("name is required: rejects empty string", () => {
    const result = createRuleSchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });

  it("name max 200 chars", () => {
    const result = createRuleSchema.safeParse({ name: "a".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("description is optional", () => {
    const result = createRuleSchema.parse({ name: "Wait for confirmation" });
    expect(result.description).toBeUndefined();
  });

  it("accepts rule with description", () => {
    const result = createRuleSchema.parse({
      name: "Stop after 3 losses",
      description: "Walk away after 3 consecutive losing trades",
    });
    expect(result.description).toBe("Walk away after 3 consecutive losing trades");
  });
});

describe("logProgressSchema", () => {
  const validLog = {
    date: "2024-03-15",
    rulesFollowed: { "rule-1": true, "rule-2": false },
  };

  it("accepts valid log", () => {
    const result = logProgressSchema.parse(validLog);
    expect(result.date).toBe("2024-03-15");
    expect(result.rulesFollowed["rule-1"]).toBe(true);
  });

  it("date must be YYYY-MM-DD", () => {
    const result = logProgressSchema.safeParse({ ...validLog, date: "2024-03-15" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid date format", () => {
    const result = logProgressSchema.safeParse({ ...validLog, date: "15-03-2024" });
    expect(result.success).toBe(false);
  });

  it("rulesFollowed accepts Record<string, boolean>", () => {
    const result = logProgressSchema.parse({
      ...validLog,
      rulesFollowed: { a: true, b: false, c: true },
    });
    expect(Object.keys(result.rulesFollowed)).toHaveLength(3);
  });

  it("notes is optional", () => {
    const result = logProgressSchema.parse(validLog);
    expect(result.notes).toBeUndefined();
  });

  it("accepts log with notes", () => {
    const result = logProgressSchema.parse({
      ...validLog,
      notes: "Struggled with patience today",
    });
    expect(result.notes).toBe("Struggled with patience today");
  });
});
