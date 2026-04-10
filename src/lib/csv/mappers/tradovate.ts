import crypto from "crypto";
import type { BrokerMapper, RawCSVRow, MappedTrade } from "../types";

function hash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 16);
}

export const tradovateMapper: BrokerMapper = {
  name: "Tradovate",

  detect: (headers) => {
    const lower = headers.map((h) => h.toLowerCase());
    return lower.includes("orderstatus") || lower.includes("avgfillprice") || lower.includes("contractname");
  },

  map: (row: RawCSVRow): MappedTrade | null => {
    const symbol = row["Contract"] || row["ContractName"] || row["Symbol"];
    const buySell = row["B/S"] || row["Side"] || row["Action"] || "";
    const fillPrice = row["AvgFillPrice"] || row["Avg Fill Price"] || row["Price"];
    const qty = row["Filled Qty"] || row["FilledQty"] || row["Qty"];
    const dateTime = row["Fill Time"] || row["FillTime"] || row["Time"];
    const commission = row["Commission"] || row["Comm"] || "0";

    if (!symbol || !fillPrice || !qty || !dateTime) return null;

    return {
      symbol: symbol.toUpperCase().trim(),
      side: buySell.toLowerCase().includes("sell") ? "short" : "long",
      assetType: "future",
      entryPrice: fillPrice.replace(/[$,]/g, ""),
      exitPrice: fillPrice.replace(/[$,]/g, ""),
      quantity: Math.abs(parseFloat(qty.replace(/,/g, ""))).toString(),
      entryDate: new Date(dateTime).toISOString(),
      exitDate: new Date(dateTime).toISOString(),
      fees: Math.abs(parseFloat(commission.replace(/[$,]/g, ""))).toString(),
      externalId: `tv_${hash(`${symbol}${dateTime}${fillPrice}${qty}`)}`,
    };
  },
};
