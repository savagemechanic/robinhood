import {
  pgTable,
  uuid,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { trades } from "./trades";

export const playbooks = pgTable(
  "playbooks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    entryCriteria: text("entry_criteria"),
    exitRules: text("exit_rules"),
    positionSizing: text("position_sizing"),
    riskRules: text("risk_rules"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_playbooks_user").on(t.userId)]
);

export const tradePlaybooks = pgTable(
  "trade_playbooks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),
    playbookId: uuid("playbook_id")
      .notNull()
      .references(() => playbooks.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("idx_trade_playbooks_unique").on(t.tradeId, t.playbookId),
    index("idx_trade_playbooks_trade").on(t.tradeId),
    index("idx_trade_playbooks_playbook").on(t.playbookId),
  ]
);
