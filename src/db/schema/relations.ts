import { relations } from "drizzle-orm";
import { tradingAccounts } from "./trading-accounts";
import { trades, tradeExecutions } from "./trades";
import { tagCategories, tags, tradeTags } from "./tags";
import { playbooks, tradePlaybooks } from "./playbooks";
import { tradeScreenshots } from "./screenshots";
import { backtests } from "./backtests";

// Trading accounts
export const tradingAccountsRelations = relations(
  tradingAccounts,
  ({ many }) => ({
    trades: many(trades),
    backtests: many(backtests),
  })
);

// Trades
export const tradesRelations = relations(trades, ({ one, many }) => ({
  account: one(tradingAccounts, {
    fields: [trades.accountId],
    references: [tradingAccounts.id],
  }),
  backtest: one(backtests, {
    fields: [trades.backtestId],
    references: [backtests.id],
  }),
  executions: many(tradeExecutions),
  tradeTags: many(tradeTags),
  tradePlaybooks: many(tradePlaybooks),
  screenshots: many(tradeScreenshots),
}));

// Backtests
export const backtestsRelations = relations(backtests, ({ one, many }) => ({
  playbook: one(playbooks, {
    fields: [backtests.playbookId],
    references: [playbooks.id],
  }),
  account: one(tradingAccounts, {
    fields: [backtests.accountId],
    references: [tradingAccounts.id],
  }),
  trades: many(trades),
}));

// Trade executions
export const tradeExecutionsRelations = relations(
  tradeExecutions,
  ({ one }) => ({
    trade: one(trades, {
      fields: [tradeExecutions.tradeId],
      references: [trades.id],
    }),
  })
);

// Tag categories → tags
export const tagCategoriesRelations = relations(
  tagCategories,
  ({ many }) => ({
    tags: many(tags),
  })
);

// Tags
export const tagsRelations = relations(tags, ({ one, many }) => ({
  category: one(tagCategories, {
    fields: [tags.categoryId],
    references: [tagCategories.id],
  }),
  tradeTags: many(tradeTags),
}));

// Trade tags (junction)
export const tradeTagsRelations = relations(tradeTags, ({ one }) => ({
  trade: one(trades, {
    fields: [tradeTags.tradeId],
    references: [trades.id],
  }),
  tag: one(tags, {
    fields: [tradeTags.tagId],
    references: [tags.id],
  }),
}));

// Playbooks
export const playbooksRelations = relations(playbooks, ({ many }) => ({
  tradePlaybooks: many(tradePlaybooks),
  backtests: many(backtests),
}));

// Trade playbooks (junction)
export const tradePlaybooksRelations = relations(
  tradePlaybooks,
  ({ one }) => ({
    trade: one(trades, {
      fields: [tradePlaybooks.tradeId],
      references: [trades.id],
    }),
    playbook: one(playbooks, {
      fields: [tradePlaybooks.playbookId],
      references: [playbooks.id],
    }),
  })
);

// Trade screenshots
export const tradeScreenshotsRelations = relations(
  tradeScreenshots,
  ({ one }) => ({
    trade: one(trades, {
      fields: [tradeScreenshots.tradeId],
      references: [trades.id],
    }),
  })
);
