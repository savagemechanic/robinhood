import crypto from "crypto";
import type { BrokerMapper, RawCSVRow, MappedTrade } from "../types";

function hash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 16);
}

export const ibMapper: BrokerMapper = {
  name: "Interactive Brokers",

  detect: (headers) => {
    const lower = headers.map((h) => h.toLowerCase());
    return lower.includes("tradeid") || lower.includes("iborderid") || lower.includes("tradedate");
  },

  map: (row: RawCSVRow): MappedTrade | null => {
    const symbol = row["Symbol"] || row["UnderlyingSymbol"];
    const buySell = row["Buy/Sell"] || row["Side"] || "";
    const price = row["TradePrice"] || row["T. Price"] || row["Price"];
    const quantity = row["Quantity"] || row["Qty"];
    const dateTime = row["DateTime"] || row["TradeDate"] || row["Date/Time"];
    const commission = row["IBCommission"] || row["Commission"] || "0";

    if (!symbol || !price || !quantity || !dateTime) return null;

    const side = buySell.toUpperCase().includes("BUY") ? "long" : "short";

    return {
      symbol: symbol.toUpperCase().trim(),
      side,
      assetType: "stock",
      entryPrice: price.replace(/[$,]/g, ""),
      exitPrice: price.replace(/[$,]/g, ""),
      quantity: Math.abs(parseFloat(quantity.replace(/,/g, ""))).toString(),
      entryDate: new Date(dateTime).toISOString(),
      exitDate: new Date(dateTime).toISOString(),
      fees: Math.abs(parseFloat(commission.replace(/[$,]/g, ""))).toString(),
      externalId: `ib_${hash(`${symbol}${dateTime}${price}${quantity}`)}`,
    };
  },
};
