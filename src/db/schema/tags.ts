import {
  pgTable,
  uuid,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { tagCategoryTypeEnum } from "./enums";
import { trades } from "./trades";

export const tagCategories = pgTable(
  "tag_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    type: tagCategoryTypeEnum("type").notNull().default("custom"),
    color: text("color").notNull().default("#6b7280"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("idx_tag_categories_user").on(t.userId)]
);

export const tags = pgTable(
  "tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => tagCategories.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    color: text("color"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_tags_user").on(t.userId),
    index("idx_tags_category").on(t.categoryId),
  ]
);

export const tradeTags = pgTable(
  "trade_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("idx_trade_tags_unique").on(t.tradeId, t.tagId),
    index("idx_trade_tags_trade").on(t.tradeId),
    index("idx_trade_tags_tag").on(t.tagId),
  ]
);
