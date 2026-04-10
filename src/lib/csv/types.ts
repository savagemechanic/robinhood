export interface RawCSVRow {
  [key: string]: string;
}

export interface MappedTrade {
  symbol: string;
  side: "long" | "short";
  assetType: "stock" | "option" | "future" | "forex" | "crypto";
  entryPrice: string;
  exitPrice: string;
  quantity: string;
  entryDate: string;
  exitDate: string;
  fees: string;
  externalId: string;
}

export interface BrokerMapper {
  name: string;
  detect: (headers: string[]) => boolean;
  map: (row: RawCSVRow) => MappedTrade | null;
}

export type BrokerFormat =
  | "generic"
  | "interactive-brokers"
  | "metatrader"
  | "tradovate"
  | "thinkorswim";
