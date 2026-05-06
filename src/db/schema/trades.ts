import {
  pgTable,
  uuid,
  text,
  numeric,
  integer,
  timestamp,
  date,
  jsonb,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import {
  assetTypeEnum,
  tradeSideEnum,
  tradeStatusEnum,
  executionSideEnum,
} from "./enums";
import { tradingAccounts } from "./trading-accounts";
import { backtests } from "./backtests";

export const trades = pgTable(
  "trades",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    accountId: uuid("account_id").references(() => tradingAccounts.id, {
      onDelete: "set null",
    }),
    symbol: text("symbol").notNull(),
    assetType: assetTypeEnum("asset_type").notNull().default("stock"),
    side: tradeSideEnum("side").notNull(),
    status: tradeStatusEnum("status").notNull().default("closed"),
    entryPrice: numeric("entry_price").notNull(),
    exitPrice: numeric("exit_price"),
    quantity: numeric("quantity").notNull(),
    entryDate: timestamp("entry_date", { withTimezone: true }).notNull(),
    exitDate: timestamp("exit_date", { withTimezone: true }),
    tradeDate: date("trade_date").notNull(),
    pnl: numeric("pnl"),
    pnlPercent: numeric("pnl_percent"),
    fees: numeric("fees").notNull().default("0"),
    netPnl: numeric("net_pnl"),
    stopLoss: numeric("stop_loss"),
    profitTarget: numeric("profit_target"),
    rMultiple: numeric("r_multiple"),
    duration: integer("duration"), // seconds
    notes: text("notes"),
    externalId: text("external_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    isBacktest: boolean("is_backtest").notNull().default(false),
    backtestId: uuid("backtest_id").references(() => backtests.id, {
      onDelete: "cascade",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_trades_user_date").on(t.userId, t.tradeDate),
    index("idx_trades_user_symbol").on(t.userId, t.symbol),
    index("idx_trades_user_status").on(t.userId, t.status),
    index("idx_trades_user_is_backtest").on(t.userId, t.isBacktest),
    index("idx_trades_backtest").on(t.backtestId),
    uniqueIndex("idx_trades_external_id").on(t.externalId),
  ]
);

export const tradeExecutions = pgTable(
  "trade_executions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),
    side: executionSideEnum("side").notNull(),
    price: numeric("price").notNull(),
    quantity: numeric("quantity").notNull(),
    fees: numeric("fees").notNull().default("0"),
    executedAt: timestamp("executed_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_executions_trade").on(t.tradeId)]
);
