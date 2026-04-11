import { describe, it, expect } from "vitest";
import { journalEntrySchema, moodValues } from "@/validations/journal";

describe("journalEntrySchema", () => {
  const validDate = "2024-03-15";

  it("accepts valid entry with all fields", () => {
    const result = journalEntrySchema.parse({
      date: validDate,
      premarketPlan: "Watch AAPL for breakout",
      watchlist: ["AAPL", "TSLA", "MSFT"],
      whatIDidGreat: "Followed my plan",
      mistakesMade: "Chased a trade",
      reinforcements: "Stick to setups",
      recap: "Good day overall",
      mood: "great",
    });
    expect(result.date).toBe(validDate);
    expect(result.mood).toBe("great");
  });

  it("accepts entry with only required date", () => {
    const result = journalEntrySchema.parse({ date: validDate });
    expect(result.date).toBe(validDate);
  });

  it("date must match YYYY-MM-DD: accepts '2024-03-15'", () => {
    const result = journalEntrySchema.safeParse({ date: "2024-03-15" });
    expect(result.success).toBe(true);
  });

  it("date rejects single-digit month/day like '2024-1-1'", () => {
    const result = journalEntrySchema.safeParse({ date: "2024-1-1" });
    expect(result.success).toBe(false);
  });

  it("date rejects wrong format like '03/15/2024'", () => {
    const result = journalEntrySchema.safeParse({ date: "03/15/2024" });
    expect(result.success).toBe(false);
  });

  it("all optional fields can be omitted", () => {
    const result = journalEntrySchema.parse({ date: validDate });
    expect(result.premarketPlan).toBeUndefined();
    expect(result.watchlist).toBeUndefined();
    expect(result.whatIDidGreat).toBeUndefined();
    expect(result.mistakesMade).toBeUndefined();
    expect(result.reinforcements).toBeUndefined();
    expect(result.recap).toBeUndefined();
    expect(result.mood).toBeUndefined();
  });

  it.each(["great", "good", "neutral", "bad", "terrible"] as const)(
    "mood accepts '%s'",
    (mood) => {
      const result = journalEntrySchema.parse({ date: validDate, mood });
      expect(result.mood).toBe(mood);
    }
  );

  it("mood rejects invalid value 'happy'", () => {
    const result = journalEntrySchema.safeParse({ date: validDate, mood: "happy" });
    expect(result.success).toBe(false);
  });

  it("mood can be undefined/omitted", () => {
    const result = journalEntrySchema.parse({ date: validDate });
    expect(result.mood).toBeUndefined();
  });

  it("watchlist accepts string array", () => {
    const result = journalEntrySchema.parse({
      date: validDate,
      watchlist: ["AAPL", "TSLA"],
    });
    expect(result.watchlist).toEqual(["AAPL", "TSLA"]);
  });

  it("watchlist accepts empty array", () => {
    const result = journalEntrySchema.parse({ date: validDate, watchlist: [] });
    expect(result.watchlist).toEqual([]);
  });

  it("empty premarketPlan string is valid", () => {
    const result = journalEntrySchema.parse({ date: validDate, premarketPlan: "" });
    expect(result.premarketPlan).toBe("");
  });

  it("recap can be empty string", () => {
    const result = journalEntrySchema.parse({ date: validDate, recap: "" });
    expect(result.recap).toBe("");
  });

  it("exports moodValues array with all 5 values", () => {
    expect(moodValues).toEqual(["great", "good", "neutral", "bad", "terrible"]);
    expect(moodValues).toHaveLength(5);
  });
});
