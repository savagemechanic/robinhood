import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { trades } from "./trades";

export const tradeScreenshots = pgTable(
  "trade_screenshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    url: text("url").notNull(),
    filename: text("filename"),
    annotations: text("annotations"), // JSON string for overlay data
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_screenshots_trade").on(t.tradeId)]
);
