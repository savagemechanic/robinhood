import { z } from "zod";

const optionalString = z.string().optional().or(z.literal(""));
const optionalUuidString = z.union([z.string().uuid(), z.literal("")]).optional();

export const createBacktestSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  description: optionalString,
  playbookId: optionalUuidString,
  accountId: optionalUuidString,
  assetType: z
    .enum(["stock", "option", "future", "forex", "crypto"])
    .optional(),
  instruments: optionalString,
  startDate: optionalString,
  endDate: optionalString,
  startingBalance: z.string().default("0"),
  status: z
    .enum(["in_progress", "completed", "archived"])
    .default("in_progress"),
  notes: optionalString,
});

export type CreateBacktestInput = z.input<typeof createBacktestSchema>;
export type CreateBacktestOutput = z.output<typeof createBacktestSchema>;

export const updateBacktestStatusSchema = z.object({
  status: z.enum(["in_progress", "completed", "archived"]),
});

export function emptyToNull<T extends string | null | undefined>(
  v: T
): string | null {
  if (v === undefined || v === null || v === "") return null;
  return v;
}
