import type { RawCSVRow } from "@/lib/csv/types";

// ─── Generic CSV ──────────────────────────────────────────
export const GENERIC_VALID: RawCSVRow[] = [
  {
    Symbol: "AAPL", Side: "long", "Entry Price": "150.00", "Exit Price": "155.00",
    Quantity: "100", "Entry Date": "2024-03-15 09:30:00", "Exit Date": "2024-03-15 10:30:00",
    Fees: "1.00",
  },
  {
    Symbol: "tsla", Side: "short", "Entry Price": "$200.00", "Exit Price": "$195.00",
    Quantity: "50", "Entry Date": "2024-03-15 11:00:00", "Exit Date": "2024-03-15 12:00:00",
    Fees: "$2.50",
  },
];

export const GENERIC_MISSING_FIELDS: RawCSVRow[] = [
  { Symbol: "", "Entry Price": "150.00", Quantity: "100", "Entry Date": "2024-03-15" },
  { Symbol: "AAPL", "Entry Price": "", Quantity: "100", "Entry Date": "2024-03-15" },
  { Symbol: "AAPL", "Entry Price": "150.00", Quantity: "", "Entry Date": "2024-03-15" },
  { Symbol: "AAPL", "Entry Price": "150.00", Quantity: "100", "Entry Date": "" },
];

export const GENERIC_HEADERS = ["Symbol", "Side", "Entry Price", "Exit Price", "Quantity", "Entry Date", "Exit Date", "Fees"];

// ─── Interactive Brokers ──────────────────────────────────
export const IB_VALID: RawCSVRow[] = [
  {
    Symbol: "AAPL", "Buy/Sell": "BUY", TradePrice: "150.00",
    Quantity: "100", DateTime: "2024-03-15 09:30:00",
    IBCommission: "-1.50",
  },
  {
    Symbol: "MSFT", "Buy/Sell": "SELL", TradePrice: "400.00",
    Quantity: "-50", DateTime: "2024-03-15 10:00:00",
    IBCommission: "-2.00",
  },
];

export const IB_MISSING: RawCSVRow[] = [
  { Symbol: "", TradePrice: "150.00", Quantity: "100", DateTime: "2024-03-15" },
];

export const IB_HEADERS = ["Symbol", "TradeID", "Buy/Sell", "TradePrice", "Quantity", "DateTime", "IBCommission"];

// ─── MetaTrader ───────────────────────────────────────────
export const MT_VALID: RawCSVRow[] = [
  {
    Symbol: "EURUSD", Type: "buy", "Open Price": "1.0850", "Close Price": "1.0870",
    Volume: "1.0", "Open Time": "2024-03-15 09:30:00", "Close Time": "2024-03-15 10:30:00",
    Commission: "-3.00", Swap: "-0.50", Ticket: "12345",
  },
  {
    Symbol: "GBPUSD", Type: "sell", "Open Price": "1.2700", "Close Price": "1.2680",
    Volume: "0.5", "Open Time": "2024-03-15 11:00:00", "Close Time": "2024-03-15 12:00:00",
    Commission: "-2.00", Swap: "0.10", Ticket: "12346",
  },
];

export const MT_BALANCE: RawCSVRow[] = [
  { Symbol: "", Type: "balance", "Open Price": "0", Volume: "0", "Open Time": "2024-03-15" },
  { Symbol: "", Type: "credit", "Open Price": "0", Volume: "0", "Open Time": "2024-03-15" },
];

export const MT_HEADERS = ["Ticket", "Symbol", "Type", "Open Price", "Close Price", "Volume", "Open Time", "Close Time", "Commission", "Swap", "Profit"];

// ─── Tradovate ────────────────────────────────────────────
export const TV_VALID: RawCSVRow[] = [
  {
    Contract: "ESH4", "B/S": "Buy", AvgFillPrice: "5200.00",
    "Filled Qty": "2", "Fill Time": "2024-03-15 09:30:00",
    Commission: "4.50", OrderStatus: "Filled",
  },
  {
    Contract: "NQH4", "B/S": "Sell", AvgFillPrice: "18500.00",
    "Filled Qty": "-1", "Fill Time": "2024-03-15 10:00:00",
    Commission: "4.50", OrderStatus: "Filled",
  },
];

export const TV_HEADERS = ["Contract", "B/S", "AvgFillPrice", "Filled Qty", "Fill Time", "Commission", "OrderStatus"];

// ─── ThinkorSwim ──────────────────────────────────────────
export const TOS_VALID: RawCSVRow[] = [
  {
    Symbol: "AAPL 240315C150", Side: "BUY", Price: "5.50",
    Qty: "10", "Exec Time": "2024-03-15 09:30:00",
    Commissions: "-6.50", Spread: "SINGLE", "Pos Effect": "TO OPEN",
  },
  {
    Symbol: "TSLA", Side: "SELL", Price: "200.00",
    Qty: "-50", "Exec Time": "2024-03-15 10:00:00",
    Commissions: "-3.00", Spread: "STOCK", "Pos Effect": "TO CLOSE",
  },
];

export const TOS_HEADERS = ["Symbol", "Side", "Price", "Qty", "Exec Time", "Commissions", "Spread", "Pos Effect"];

// ─── Unknown format (should fall back to generic) ─────────
export const UNKNOWN_HEADERS = ["foo", "bar", "baz"];
