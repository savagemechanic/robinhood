import {
  pgTable,
  uuid,
  text,
  numeric,
  date,
  jsonb,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const scoreSnapshots = pgTable(
  "score_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    date: date("date").notNull(),
    score: numeric("score").notNull(), // 0-100
    breakdown: jsonb("breakdown").$type<{
      winRate: number;
      profitFactor: number;
      avgWinLossRatio: number;
      maxDrawdown: number;
      consistency: number;
      recoveryFactor: number;
    }>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("idx_score_user_date").on(t.userId, t.date)]
);
