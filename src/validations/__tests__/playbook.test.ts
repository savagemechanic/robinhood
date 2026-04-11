import { describe, it, expect } from "vitest";
import { createPlaybookSchema, assignPlaybookSchema } from "@/validations/playbook";

const validUUID = "550e8400-e29b-41d4-a716-446655440000";

describe("createPlaybookSchema", () => {
  it("accepts valid input with name only", () => {
    const result = createPlaybookSchema.parse({ name: "Breakout Setup" });
    expect(result.name).toBe("Breakout Setup");
  });

  it("name is required: rejects empty string", () => {
    const result = createPlaybookSchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });

  it("name max 100 chars", () => {
    const result = createPlaybookSchema.safeParse({ name: "a".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("name at exactly 100 chars is valid", () => {
    const result = createPlaybookSchema.parse({ name: "a".repeat(100) });
    expect(result.name).toHaveLength(100);
  });

  it("description is optional", () => {
    const result = createPlaybookSchema.parse({ name: "Setup" });
    expect(result.description).toBeUndefined();
  });

  it("accepts all optional fields", () => {
    const result = createPlaybookSchema.parse({
      name: "Mean Reversion",
      description: "Fade extended moves",
      entryCriteria: "RSI below 30",
      exitRules: "Target 1R",
      positionSizing: "1% risk per trade",
      riskRules: "Max 3 trades per day",
    });
    expect(result.entryCriteria).toBe("RSI below 30");
    expect(result.exitRules).toBe("Target 1R");
    expect(result.positionSizing).toBe("1% risk per trade");
    expect(result.riskRules).toBe("Max 3 trades per day");
  });

  it("rejects missing name field entirely", () => {
    const result = createPlaybookSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("assignPlaybookSchema", () => {
  it("accepts valid tradeId UUID and playbookIds array", () => {
    const result = assignPlaybookSchema.parse({
      tradeId: validUUID,
      playbookIds: [validUUID],
    });
    expect(result.tradeId).toBe(validUUID);
    expect(result.playbookIds).toHaveLength(1);
  });

  it("tradeId must be UUID format", () => {
    const result = assignPlaybookSchema.safeParse({
      tradeId: "not-a-uuid",
      playbookIds: [],
    });
    expect(result.success).toBe(false);
  });

  it("playbookIds must be array of UUIDs", () => {
    const result = assignPlaybookSchema.safeParse({
      tradeId: validUUID,
      playbookIds: ["not-a-uuid"],
    });
    expect(result.success).toBe(false);
  });

  it("accepts empty playbookIds array", () => {
    const result = assignPlaybookSchema.parse({
      tradeId: validUUID,
      playbookIds: [],
    });
    expect(result.playbookIds).toEqual([]);
  });

  it("accepts multiple valid UUIDs in playbookIds", () => {
    const uuid2 = "660e8400-e29b-41d4-a716-446655440001";
    const result = assignPlaybookSchema.parse({
      tradeId: validUUID,
      playbookIds: [validUUID, uuid2],
    });
    expect(result.playbookIds).toHaveLength(2);
  });
});
