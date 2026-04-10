import {
  pgTable,
  uuid,
  text,
  date,
  jsonb,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { moodTypeEnum } from "./enums";

export const journalEntries = pgTable(
  "journal_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    date: date("date").notNull(),
    premarketPlan: text("premarket_plan"),
    watchlist: jsonb("watchlist").$type<string[]>().default([]),
    whatIDidGreat: text("what_i_did_great"),
    mistakesMade: text("mistakes_made"),
    reinforcements: text("reinforcements"),
    recap: text("recap"),
    mood: moodTypeEnum("mood"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("idx_journal_user_date").on(t.userId, t.date),
    index("idx_journal_user").on(t.userId),
  ]
);
