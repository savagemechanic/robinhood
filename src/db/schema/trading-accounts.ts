import {
  pgTable,
  uuid,
  text,
  numeric,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { accountTypeEnum } from "./enums";

export const tradingAccounts = pgTable(
  "trading_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    broker: text("broker").notNull(),
    accountType: accountTypeEnum("account_type").notNull().default("live"),
    initialBalance: numeric("initial_balance").notNull().default("0"),
    currency: text("currency").notNull().default("USD"),
    // Prop firm fields
    targetProfit: numeric("target_profit"),
    maxDrawdown: numeric("max_drawdown"),
    challengeStartDate: date("challenge_start_date"),
    challengeEndDate: date("challenge_end_date"),
    isDefault: text("is_default").notNull().default("false"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_trading_accounts_user").on(t.userId)]
);
