import type { TradeForAnalytics } from "@/lib/analytics/types";

/**
 * Factory for creating TradeForAnalytics objects with sensible defaults.
 * Override any field by passing a partial object.
 */
let _id = 0;
export function makeTrade(
  overrides: Partial<TradeForAnalytics> = {}
): TradeForAnalytics {
  _id++;
  return {
    id: `trade-${_id}`,
    symbol: "AAPL",
    side: "long",
    assetType: "stock",
    status: "closed",
    entryPrice: "150.00",
    exitPrice: "155.00",
    quantity: "100",
    entryDate: new Date("2024-06-03T10:00:00"),
    exitDate: new Date("2024-06-03T14:00:00"),
    tradeDate: "2024-06-03",
    pnl: "500.00",
    netPnl: "500.00",
    pnlPercent: "3.33",
    fees: "0.00",
    rMultiple: "2.50",
    duration: 14400, // 4 hours in seconds
    ...overrides,
  };
}

/** Empty array — no trades */
export const EMPTY_TRADES: TradeForAnalytics[] = [];

/** Single winning trade: +500 */
export const SINGLE_WIN: TradeForAnalytics[] = [
  makeTrade({ netPnl: "500.00", rMultiple: "2.50" }),
];

/** Single losing trade: -300 */
export const SINGLE_LOSS: TradeForAnalytics[] = [
  makeTrade({ netPnl: "-300.00", rMultiple: "-1.50" }),
];

/**
 * MIXED_TRADES — 10 trades across different days/hours
 * 6 wins: 500, 200, 350, 150, 800, 100
 * 3 losses: -250, -400, -150
 * 1 break-even: 0.00
 *
 * Total net P&L: 1300
 * Wins: 6, Losses: 4 (break-even counts as loss since pnl(t) <= 0)
 * Win rate: 0.6
 * Avg win: 2100/6 = 350
 * Avg loss: -800/4 = -200
 * Largest win: 800, Largest loss: -400
 * Profit factor: 2100/800 = 2.625
 * R-multiples: 2.50, 1.00, 1.75, 0.75, 4.00, 0.50, -1.25, -2.00, -0.75, 0.00
 * Avg R-multiple: (2.50+1.00+1.75+0.75+4.00+0.50-1.25-2.00-0.75+0.00)/10 = 0.65
 */
export const MIXED_TRADES: TradeForAnalytics[] = [
  // Day 1 (Monday 2024-06-03) — 3 trades at different hours
  makeTrade({
    netPnl: "500.00",
    rMultiple: "2.50",
    entryDate: new Date("2024-06-03T09:30:00"),
    tradeDate: "2024-06-03",
    duration: 3600,
  }),
  makeTrade({
    netPnl: "200.00",
    rMultiple: "1.00",
    entryDate: new Date("2024-06-03T10:30:00"),
    tradeDate: "2024-06-03",
    duration: 7200,
  }),
  makeTrade({
    netPnl: "-250.00",
    rMultiple: "-1.25",
    entryDate: new Date("2024-06-03T14:00:00"),
    tradeDate: "2024-06-03",
    duration: 1800,
  }),

  // Day 2 (Tuesday 2024-06-04) — 3 trades
  makeTrade({
    netPnl: "350.00",
    rMultiple: "1.75",
    entryDate: new Date("2024-06-04T09:30:00"),
    tradeDate: "2024-06-04",
    duration: 5400,
  }),
  makeTrade({
    netPnl: "-400.00",
    rMultiple: "-2.00",
    entryDate: new Date("2024-06-04T11:00:00"),
    tradeDate: "2024-06-04",
    duration: 2700,
  }),
  makeTrade({
    netPnl: "150.00",
    rMultiple: "0.75",
    entryDate: new Date("2024-06-04T13:00:00"),
    tradeDate: "2024-06-04",
    duration: 4500,
  }),

  // Day 3 (Wednesday 2024-06-05) — 2 trades
  makeTrade({
    netPnl: "800.00",
    rMultiple: "4.00",
    entryDate: new Date("2024-06-05T10:00:00"),
    tradeDate: "2024-06-05",
    duration: 10800,
  }),
  makeTrade({
    netPnl: "-150.00",
    rMultiple: "-0.75",
    entryDate: new Date("2024-06-05T14:30:00"),
    tradeDate: "2024-06-05",
    duration: 900,
  }),

  // Day 4 (Thursday 2024-06-06) — 2 trades
  makeTrade({
    netPnl: "100.00",
    rMultiple: "0.50",
    entryDate: new Date("2024-06-06T09:30:00"),
    tradeDate: "2024-06-06",
    duration: 6000,
  }),
  makeTrade({
    netPnl: "0.00",
    rMultiple: "0.00",
    entryDate: new Date("2024-06-06T15:00:00"),
    tradeDate: "2024-06-06",
    duration: 1200,
  }),
];

/** ALL_WINS — 5 trades, all profitable: 100+200+300+150+250 = 1000 */
export const ALL_WINS: TradeForAnalytics[] = [
  makeTrade({ netPnl: "100.00", rMultiple: "0.50", tradeDate: "2024-06-10", entryDate: new Date("2024-06-10T10:00:00"), duration: 3600 }),
  makeTrade({ netPnl: "200.00", rMultiple: "1.00", tradeDate: "2024-06-11", entryDate: new Date("2024-06-11T10:00:00"), duration: 3600 }),
  makeTrade({ netPnl: "300.00", rMultiple: "1.50", tradeDate: "2024-06-12", entryDate: new Date("2024-06-12T10:00:00"), duration: 3600 }),
  makeTrade({ netPnl: "150.00", rMultiple: "0.75", tradeDate: "2024-06-13", entryDate: new Date("2024-06-13T10:00:00"), duration: 3600 }),
  makeTrade({ netPnl: "250.00", rMultiple: "1.25", tradeDate: "2024-06-14", entryDate: new Date("2024-06-14T10:00:00"), duration: 3600 }),
];

/** ALL_LOSSES — 5 trades, all losing: -100-200-300-150-250 = -1000 */
export const ALL_LOSSES: TradeForAnalytics[] = [
  makeTrade({ netPnl: "-100.00", rMultiple: "-0.50", tradeDate: "2024-06-10", entryDate: new Date("2024-06-10T10:00:00"), duration: 3600 }),
  makeTrade({ netPnl: "-200.00", rMultiple: "-1.00", tradeDate: "2024-06-11", entryDate: new Date("2024-06-11T10:00:00"), duration: 3600 }),
  makeTrade({ netPnl: "-300.00", rMultiple: "-1.50", tradeDate: "2024-06-12", entryDate: new Date("2024-06-12T10:00:00"), duration: 3600 }),
  makeTrade({ netPnl: "-150.00", rMultiple: "-0.75", tradeDate: "2024-06-13", entryDate: new Date("2024-06-13T10:00:00"), duration: 3600 }),
  makeTrade({ netPnl: "-250.00", rMultiple: "-1.25", tradeDate: "2024-06-14", entryDate: new Date("2024-06-14T10:00:00"), duration: 3600 }),
];

/** BREAK_EVEN — single trade with 0.00 P&L (counts as a loss) */
export const BREAK_EVEN: TradeForAnalytics[] = [
  makeTrade({ netPnl: "0.00", rMultiple: "0.00" }),
];

/**
 * STREAK_TRADES — W W W L L W W W W L
 * maxConsecutiveWins = 4, maxConsecutiveLosses = 2
 */
export const STREAK_TRADES: TradeForAnalytics[] = [
  makeTrade({ netPnl: "100.00", tradeDate: "2024-07-01", entryDate: new Date("2024-07-01T10:00:00") }), // W
  makeTrade({ netPnl: "200.00", tradeDate: "2024-07-01", entryDate: new Date("2024-07-01T11:00:00") }), // W
  makeTrade({ netPnl: "50.00",  tradeDate: "2024-07-02", entryDate: new Date("2024-07-02T10:00:00") }), // W
  makeTrade({ netPnl: "-100.00", tradeDate: "2024-07-02", entryDate: new Date("2024-07-02T14:00:00") }), // L
  makeTrade({ netPnl: "-50.00", tradeDate: "2024-07-03", entryDate: new Date("2024-07-03T10:00:00") }), // L
  makeTrade({ netPnl: "300.00", tradeDate: "2024-07-03", entryDate: new Date("2024-07-03T14:00:00") }), // W
  makeTrade({ netPnl: "150.00", tradeDate: "2024-07-04", entryDate: new Date("2024-07-04T10:00:00") }), // W
  makeTrade({ netPnl: "250.00", tradeDate: "2024-07-04", entryDate: new Date("2024-07-04T14:00:00") }), // W
  makeTrade({ netPnl: "75.00",  tradeDate: "2024-07-05", entryDate: new Date("2024-07-05T10:00:00") }), // W
  makeTrade({ netPnl: "-200.00", tradeDate: "2024-07-05", entryDate: new Date("2024-07-05T14:00:00") }), // L
];
