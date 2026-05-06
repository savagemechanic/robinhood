import { pgEnum } from "drizzle-orm/pg-core";

export const assetTypeEnum = pgEnum("asset_type", [
  "stock",
  "option",
  "future",
  "forex",
  "crypto",
]);

export const tradeSideEnum = pgEnum("trade_side", ["long", "short"]);

export const tradeStatusEnum = pgEnum("trade_status", [
  "open",
  "closed",
  "partial",
]);

export const orderTypeEnum = pgEnum("order_type", [
  "market",
  "limit",
  "stop",
  "stop_limit",
]);

export const executionSideEnum = pgEnum("execution_side", ["entry", "exit"]);

export const accountTypeEnum = pgEnum("account_type", [
  "live",
  "paper",
  "prop_firm",
]);

export const tagCategoryTypeEnum = pgEnum("tag_category_type", [
  "setup",
  "mistake",
  "condition",
  "mental_state",
  "lifestyle",
  "custom",
]);

export const moodTypeEnum = pgEnum("mood_type", [
  "great",
  "good",
  "neutral",
  "bad",
  "terrible",
]);

export const goalPeriodEnum = pgEnum("goal_period", [
  "daily",
  "weekly",
  "monthly",
  "quarterly",
  "yearly",
]);

export const goalMetricEnum = pgEnum("goal_metric", [
  "win_rate",
  "profit_factor",
  "max_trades",
  "min_r_multiple",
  "max_drawdown",
  "net_pnl",
  "custom",
]);

export const viewModeEnum = pgEnum("view_mode", [
  "dollars",
  "percentage",
  "r_multiple",
  "ticks",
  "pips",
]);

export const backtestStatusEnum = pgEnum("backtest_status", [
  "in_progress",
  "completed",
  "archived",
]);
