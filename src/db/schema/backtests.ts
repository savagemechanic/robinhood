import {
  pgTable,
  uuid,
  text,
  numeric,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { assetTypeEnum, backtestStatusEnum } from "./enums";
import { playbooks } from "./playbooks";
import { tradingAccounts } from "./trading-accounts";

export const backtests = pgTable(
  "backtests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    playbookId: uuid("playbook_id").references(() => playbooks.id, {
      onDelete: "set null",
    }),
    accountId: uuid("account_id").references(() => tradingAccounts.id, {
      onDelete: "set null",
    }),
    assetType: assetTypeEnum("asset_type"),
    instruments: text("instruments"),
    startDate: date("start_date"),
    endDate: date("end_date"),
    startingBalance: numeric("starting_balance").notNull().default("0"),
    status: backtestStatusEnum("status").notNull().default("in_progress"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_backtests_user").on(t.userId),
    index("idx_backtests_user_status").on(t.userId, t.status),
    index("idx_backtests_playbook").on(t.playbookId),
  ]
);
