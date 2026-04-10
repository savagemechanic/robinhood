import {
  pgTable,
  uuid,
  text,
  numeric,
  boolean,
  date,
  jsonb,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { goalPeriodEnum, goalMetricEnum } from "./enums";

export const goals = pgTable(
  "goals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    metric: goalMetricEnum("metric").notNull(),
    targetValue: numeric("target_value").notNull(),
    period: goalPeriodEnum("period").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_goals_user").on(t.userId)]
);

export const rules = pgTable(
  "rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_rules_user").on(t.userId)]
);

export const progressLogs = pgTable(
  "progress_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    date: date("date").notNull(),
    rulesFollowed: jsonb("rules_followed").$type<
      Record<string, boolean>
    >(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_progress_user_date").on(t.userId, t.date)]
);
