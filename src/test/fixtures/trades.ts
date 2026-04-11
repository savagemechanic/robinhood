import type { TradeForAnalytics } from "@/lib/analytics/types";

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
    entryDate: new Date("2024-03-15T09:30:00Z"),
    exitDate: new Date("2024-03-15T10:30:00Z"),
    tradeDate: "2024-03-15",
    pnl: "500.00",
    netPnl: "499.00",
    pnlPercent: "3.3333",
    fees: "1.00",
    rMultiple: "2.50",
    duration: 3600,
    ...overrides,
  };
}

// ─── Predefined fixture arrays ────────────────────────────

export const EMPTY_TRADES: TradeForAnalytics[] = [];

export const SINGLE_WIN: TradeForAnalytics[] = [
  makeTrade({ netPnl: "500.00", pnl: "501.00", fees: "1.00" }),
];

export const SINGLE_LOSS: TradeForAnalytics[] = [
  makeTrade({ netPnl: "-300.00", pnl: "-299.00", fees: "1.00" }),
];

// 10 trades: 6 wins, 4 losses (including 1 break-even which counts as loss)
export const MIXED_TRADES: TradeForAnalytics[] = [
  // Wins
  makeTrade({
    symbol: "AAPL", netPnl: "500.00", rMultiple: "2.50",
    entryDate: new Date("2024-03-11T09:30:00Z"), tradeDate: "2024-03-11", duration: 3600,
  }),
  makeTrade({
    symbol: "MSFT", netPnl: "200.00", rMultiple: "1.00",
    entryDate: new Date("2024-03-11T14:00:00Z"), tradeDate: "2024-03-11", duration: 1800,
  }),
  makeTrade({
    symbol: "GOOGL", netPnl: "350.00", rMultiple: "1.75",
    entryDate: new Date("2024-03-12T10:00:00Z"), tradeDate: "2024-03-12", duration: 7200,
  }),
  makeTrade({
    symbol: "AAPL", netPnl: "150.00", rMultiple: "0.75",
    entryDate: new Date("2024-03-13T09:30:00Z"), tradeDate: "2024-03-13", duration: 900,
  }),
  makeTrade({
    symbol: "TSLA", netPnl: "800.00", rMultiple: "4.00",
    entryDate: new Date("2024-03-14T11:00:00Z"), tradeDate: "2024-03-14", duration: 5400,
  }),
  makeTrade({
    symbol: "NVDA", netPnl: "100.00", rMultiple: "0.50",
    entryDate: new Date("2024-03-15T09:30:00Z"), tradeDate: "2024-03-15", duration: 2700,
  }),
  // Losses
  makeTrade({
    symbol: "META", netPnl: "-250.00", rMultiple: "-1.25",
    entryDate: new Date("2024-03-12T14:00:00Z"), tradeDate: "2024-03-12", duration: 3600,
  }),
  makeTrade({
    symbol: "AMZN", netPnl: "-400.00", rMultiple: "-2.00",
    entryDate: new Date("2024-03-13T11:00:00Z"), tradeDate: "2024-03-13", duration: 4500,
  }),
  makeTrade({
    symbol: "TSLA", netPnl: "-150.00", rMultiple: "-0.75",
    entryDate: new Date("2024-03-14T14:00:00Z"), tradeDate: "2024-03-14", duration: 1800,
  }),
  // Break-even (counts as loss per <=0 check)
  makeTrade({
    symbol: "AMD", netPnl: "0.00", rMultiple: "0.00",
    entryDate: new Date("2024-03-15T11:00:00Z"), tradeDate: "2024-03-15", duration: 600,
  }),
];

export const ALL_WINS: TradeForAnalytics[] = [
  makeTrade({ netPnl: "100.00", entryDate: new Date("2024-03-11T09:00:00Z"), tradeDate: "2024-03-11" }),
  makeTrade({ netPnl: "200.00", entryDate: new Date("2024-03-12T09:00:00Z"), tradeDate: "2024-03-12" }),
  makeTrade({ netPnl: "300.00", entryDate: new Date("2024-03-13T09:00:00Z"), tradeDate: "2024-03-13" }),
  makeTrade({ netPnl: "150.00", entryDate: new Date("2024-03-14T09:00:00Z"), tradeDate: "2024-03-14" }),
  makeTrade({ netPnl: "250.00", entryDate: new Date("2024-03-15T09:00:00Z"), tradeDate: "2024-03-15" }),
];

export const ALL_LOSSES: TradeForAnalytics[] = [
  makeTrade({ netPnl: "-100.00", entryDate: new Date("2024-03-11T09:00:00Z"), tradeDate: "2024-03-11" }),
  makeTrade({ netPnl: "-200.00", entryDate: new Date("2024-03-12T09:00:00Z"), tradeDate: "2024-03-12" }),
  makeTrade({ netPnl: "-300.00", entryDate: new Date("2024-03-13T09:00:00Z"), tradeDate: "2024-03-13" }),
  makeTrade({ netPnl: "-150.00", entryDate: new Date("2024-03-14T09:00:00Z"), tradeDate: "2024-03-14" }),
  makeTrade({ netPnl: "-250.00", entryDate: new Date("2024-03-15T09:00:00Z"), tradeDate: "2024-03-15" }),
];

export const BREAK_EVEN: TradeForAnalytics[] = [
  makeTrade({ netPnl: "500.00", tradeDate: "2024-03-11" }),
  makeTrade({ netPnl: "-500.00", tradeDate: "2024-03-12" }),
];

// W W W L L W W W W L — for consecutive streak testing
export const STREAK_TRADES: TradeForAnalytics[] = [
  makeTrade({ netPnl: "100.00", tradeDate: "2024-03-01" }),
  makeTrade({ netPnl: "200.00", tradeDate: "2024-03-02" }),
  makeTrade({ netPnl: "50.00", tradeDate: "2024-03-03" }),
  makeTrade({ netPnl: "-100.00", tradeDate: "2024-03-04" }),
  makeTrade({ netPnl: "-50.00", tradeDate: "2024-03-05" }),
  makeTrade({ netPnl: "300.00", tradeDate: "2024-03-06" }),
  makeTrade({ netPnl: "150.00", tradeDate: "2024-03-07" }),
  makeTrade({ netPnl: "75.00", tradeDate: "2024-03-08" }),
  makeTrade({ netPnl: "200.00", tradeDate: "2024-03-09" }),
  makeTrade({ netPnl: "-25.00", tradeDate: "2024-03-10" }),
];
