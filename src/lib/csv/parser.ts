import Papa from "papaparse";
import type { RawCSVRow, MappedTrade, BrokerFormat } from "./types";
import { genericMapper } from "./mappers/generic";
import { ibMapper } from "./mappers/interactive-brokers";
import { metatraderMapper } from "./mappers/metatrader";
import { tradovateMapper } from "./mappers/tradovate";
import { thinkorswimMapper } from "./mappers/thinkorswim";

const mappers = {
  generic: genericMapper,
  "interactive-brokers": ibMapper,
  metatrader: metatraderMapper,
  tradovate: tradovateMapper,
  thinkorswim: thinkorswimMapper,
} as const;

export function parseCSV(csvText: string): RawCSVRow[] {
  const result = Papa.parse<RawCSVRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  return result.data;
}

export function mapTrades(
  rows: RawCSVRow[],
  format: BrokerFormat
): { trades: MappedTrade[]; errors: number } {
  const mapper = mappers[format];
  const trades: MappedTrade[] = [];
  let errors = 0;

  for (const row of rows) {
    try {
      const mapped = mapper.map(row);
      if (mapped) trades.push(mapped);
    } catch {
      errors++;
    }
  }

  return { trades, errors };
}

export function detectBrokerFormat(headers: string[]): BrokerFormat {
  for (const [key, mapper] of Object.entries(mappers)) {
    if (mapper.detect(headers)) return key as BrokerFormat;
  }
  return "generic";
}
