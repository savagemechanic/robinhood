import crypto from "crypto";
import type { BrokerMapper, RawCSVRow, MappedTrade } from "../types";

function hash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 16);
}

export const thinkorswimMapper: BrokerMapper = {
  name: "ThinkorSwim",

  detect: (headers) => {
    const lower = headers.map((h) => h.toLowerCase());
    return lower.includes("exec time") || lower.includes("spread") || lower.includes("pos effect");
  },

  map: (row: RawCSVRow): MappedTrade | null => {
    const symbol = row["Symbol"] || row["Underlying"];
    const side = row["Side"] || row["Pos Effect"] || "";
    const price = row["Price"] || row["Avg Price"];
    const qty = row["Qty"] || row["Amount"];
    const execTime = row["Exec Time"] || row["Date"];
    const commission = row["Commissions"] || row["Commission"] || "0";

    if (!symbol || !price || !qty || !execTime) return null;

    return {
      symbol: symbol.toUpperCase().trim().split(" ")[0],
      side: side.toLowerCase().includes("sell") || side.toLowerCase().includes("to close")
        ? "short"
        : "long",
      assetType: "stock",
      entryPrice: price.replace(/[$,]/g, ""),
      exitPrice: price.replace(/[$,]/g, ""),
      quantity: Math.abs(parseFloat(qty.replace(/,/g, ""))).toString(),
      entryDate: new Date(execTime).toISOString(),
      exitDate: new Date(execTime).toISOString(),
      fees: Math.abs(parseFloat(commission.replace(/[$,]/g, ""))).toString(),
      externalId: `tos_${hash(`${symbol}${execTime}${price}${qty}`)}`,
    };
  },
};
