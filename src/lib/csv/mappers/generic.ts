import crypto from "crypto";
import type { BrokerMapper, RawCSVRow, MappedTrade } from "../types";

function hash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 16);
}

export const genericMapper: BrokerMapper = {
  name: "Generic CSV",

  detect: (headers) => {
    const lower = headers.map((h) => h.toLowerCase());
    return lower.includes("symbol") && lower.includes("entry price");
  },

  map: (row: RawCSVRow): MappedTrade | null => {
    const symbol = row["Symbol"] || row["symbol"] || row["Ticker"];
    const side = (row["Side"] || row["side"] || row["Direction"] || "long").toLowerCase();
    const entryPrice = row["Entry Price"] || row["entry_price"] || row["EntryPrice"];
    const exitPrice = row["Exit Price"] || row["exit_price"] || row["ExitPrice"];
    const quantity = row["Quantity"] || row["quantity"] || row["Qty"] || row["Size"];
    const entryDate = row["Entry Date"] || row["entry_date"] || row["EntryDate"] || row["Open Date"];
    const exitDate = row["Exit Date"] || row["exit_date"] || row["ExitDate"] || row["Close Date"];
    const fees = row["Fees"] || row["fees"] || row["Commission"] || "0";

    if (!symbol || !entryPrice || !quantity || !entryDate) return null;

    return {
      symbol: symbol.toUpperCase().trim(),
      side: side.includes("short") || side.includes("sell") ? "short" : "long",
      assetType: "stock",
      entryPrice: entryPrice.replace(/[$,]/g, ""),
      exitPrice: (exitPrice || "0").replace(/[$,]/g, ""),
      quantity: quantity.replace(/,/g, ""),
      entryDate: new Date(entryDate).toISOString(),
      exitDate: exitDate ? new Date(exitDate).toISOString() : new Date(entryDate).toISOString(),
      fees: fees.replace(/[$,]/g, ""),
      externalId: `gen_${hash(`${symbol}${entryDate}${entryPrice}${quantity}`)}`,
    };
  },
};
