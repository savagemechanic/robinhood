import type { RawCSVRow } from "@/lib/csv/types";

// ── Generic ──────────────────────────────────────────────────────────
export const GENERIC_HEADERS = ["Symbol", "Side", "Entry Price", "Exit Price", "Quantity", "Entry Date", "Exit Date", "Fees"];

export const GENERIC_VALID: RawCSVRow = {
  Symbol: "aapl",
  Side: "long",
  "Entry Price": "$150.50",
  "Exit Price": "$155.00",
  Quantity: "100",
  "Entry Date": "2024-01-15",
  "Exit Date": "2024-01-20",
  Fees: "$9.99",
};

export const GENERIC_MISSING_FIELDS: RawCSVRow = {
  Symbol: "",
  Side: "long",
  "Entry Price": "$150.50",
  "Exit Price": "$155.00",
  Quantity: "100",
  "Entry Date": "2024-01-15",
  "Exit Date": "2024-01-20",
  Fees: "$9.99",
};

// ── Interactive Brokers ──────────────────────────────────────────────
export const IB_HEADERS = ["TradeID", "Symbol", "Buy/Sell", "TradePrice", "Quantity", "DateTime", "IBCommission", "IBOrderID"];

export const IB_VALID: RawCSVRow = {
  TradeID: "12345",
  Symbol: "MSFT",
  "Buy/Sell": "BUY",
  TradePrice: "320.50",
  Quantity: "-10",
  DateTime: "2024-02-10T14:30:00",
  IBCommission: "-1.50",
  IBOrderID: "67890",
};

export const IB_MISSING: RawCSVRow = {
  TradeID: "12345",
  Symbol: "",
  "Buy/Sell": "BUY",
  TradePrice: "320.50",
  Quantity: "10",
  DateTime: "2024-02-10T14:30:00",
  IBCommission: "-1.50",
  IBOrderID: "67890",
};

// ── MetaTrader ───────────────────────────────────────────────────────
export const MT_HEADERS = ["Ticket", "Symbol", "Type", "Open Price", "Close Price", "Volume", "Open Time", "Close Time", "Commission", "Swap", "Profit"];

export const MT_VALID: RawCSVRow = {
  Ticket: "100001",
  Symbol: "eurusd",
  Type: "buy",
  "Open Price": "1.08500",
  "Close Price": "1.09000",
  Volume: "0.10",
  "Open Time": "2024-03-01 10:00:00",
  "Close Time": "2024-03-01 15:00:00",
  Commission: "-2.00",
  Swap: "-0.50",
  Profit: "50.00",
};

export const MT_BALANCE: RawCSVRow = {
  Ticket: "100002",
  Symbol: "",
  Type: "balance",
  "Open Price": "0",
  "Close Price": "0",
  Volume: "0",
  "Open Time": "2024-03-01 00:00:00",
  "Close Time": "2024-03-01 00:00:00",
  Commission: "0",
  Swap: "0",
  Profit: "5000.00",
};

// ── Tradovate ────────────────────────────────────────────────────────
export const TV_HEADERS = ["OrderStatus", "Contract", "B/S", "AvgFillPrice", "Filled Qty", "Fill Time", "Commission", "ContractName"];

export const TV_VALID: RawCSVRow = {
  OrderStatus: "Filled",
  Contract: "ESH4",
  "B/S": "Buy",
  AvgFillPrice: "5050.25",
  "Filled Qty": "-2",
  "Fill Time": "2024-03-15T09:30:00",
  Commission: "-4.50",
  ContractName: "E-mini S&P 500",
};

// ── ThinkorSwim ──────────────────────────────────────────────────────
export const TOS_HEADERS = ["Exec Time", "Spread", "Side", "Qty", "Pos Effect", "Symbol", "Price", "Commissions"];

export const TOS_VALID: RawCSVRow = {
  "Exec Time": "2024-04-01 09:31:00",
  Spread: "SINGLE",
  Side: "SELL",
  Qty: "-5",
  "Pos Effect": "TO CLOSE",
  Symbol: "AAPL 240419C170",
  Price: "3.50",
  Commissions: "-6.50",
};

// ── Unknown ──────────────────────────────────────────────────────────
export const UNKNOWN_HEADERS = ["Foo", "Bar", "Baz", "Qux"];
