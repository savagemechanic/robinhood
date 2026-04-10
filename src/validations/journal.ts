import { z } from "zod";

export const moodValues = [
  "great",
  "good",
  "neutral",
  "bad",
  "terrible",
] as const;

export type Mood = (typeof moodValues)[number];

export const journalEntrySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  premarketPlan: z.string().optional(),
  watchlist: z.array(z.string()).optional(),
  whatIDidGreat: z.string().optional(),
  mistakesMade: z.string().optional(),
  reinforcements: z.string().optional(),
  recap: z.string().optional(),
  mood: z.enum(moodValues).optional(),
});

export type JournalEntryInput = z.infer<typeof journalEntrySchema>;
