import crypto from "crypto";
import type { BrokerMapper, RawCSVRow, MappedTrade } from "../types";

function hash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 16);
}

export const metatraderMapper: BrokerMapper = {
  name: "MetaTrader",

  detect: (headers) => {
    const lower = headers.map((h) => h.toLowerCase());
    return lower.includes("ticket") || (lower.includes("type") && lower.includes("profit"));
  },

  map: (row: RawCSVRow): MappedTrade | null => {
    const symbol = row["Symbol"] || row["Item"];
    const type = row["Type"] || "";
    const openPrice = row["Open Price"] || row["Price"];
    const closePrice = row["Close Price"] || row["S / L"] || openPrice;
    const volume = row["Volume"] || row["Lots"] || row["Size"];
    const openTime = row["Open Time"] || row["Time"];
    const closeTime = row["Close Time"] || openTime;
    const commission = row["Commission"] || "0";
    const swap = row["Swap"] || "0";

    if (!symbol || !openPrice || !volume || !openTime) return null;
    if (type.toLowerCase() === "balance" || type.toLowerCase() === "credit") return null;

    const side = type.toLowerCase().includes("sell") ? "short" : "long";
    const totalFees = Math.abs(parseFloat(commission)) + Math.abs(parseFloat(swap));

    return {
      symbol: symbol.toUpperCase().trim(),
      side,
      assetType: "forex",
      entryPrice: openPrice.replace(/,/g, ""),
      exitPrice: (closePrice || openPrice).replace(/,/g, ""),
      quantity: volume.replace(/,/g, ""),
      entryDate: new Date(openTime).toISOString(),
      exitDate: new Date(closeTime).toISOString(),
      fees: totalFees.toString(),
      externalId: `mt_${hash(`${symbol}${openTime}${openPrice}${volume}`)}`,
    };
  },
};
