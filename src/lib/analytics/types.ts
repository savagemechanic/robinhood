export interface TradeForAnalytics {
  id: string;
  symbol: string;
  side: "long" | "short";
  assetType: string;
  status: string;
  entryPrice: string;
  exitPrice: string | null;
  quantity: string;
  entryDate: Date;
  exitDate: Date | null;
  tradeDate: string;
  pnl: string | null;
  netPnl: string | null;
  pnlPercent: string | null;
  fees: string;
  rMultiple: string | null;
  duration: number | null;
}

export interface AnalyticsResult {
  // Profitability
  totalNetPnl: number;
  avgWin: number;
  avgLoss: number;
  largestWin: number;
  largestLoss: number;
  winRate: number;
  profitFactor: number;
  totalWins: number;
  totalLosses: number;
  totalTrades: number;
  // Risk
  avgRMultiple: number;
  maxDrawdown: number;
  maxDrawdownPercent: number;
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;
  tradingExpectancy: number;
  recoveryFactor: number;
  // Time
  avgTradeDuration: number; // seconds
  bestTradingHour: number;
  bestTradingDay: number;
  pnlByDayOfWeek: Record<number, number>;
  pnlByHour: Record<number, number>;
  // Consistency
  dailyPnlStdDev: number;
  sharpeRatio: number;
  consistencyScore: number;
}

export interface ScoreBreakdown {
  winRate: number;
  profitFactor: number;
  avgWinLossRatio: number;
  maxDrawdown: number;
  consistency: number;
  recoveryFactor: number;
}
