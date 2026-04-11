import { describe, it, expect } from "vitest";
import {
  createTagCategorySchema,
  createTagSchema,
  assignTagsSchema,
  tagCategoryTypes,
} from "@/validations/tag";

const validUUID = "550e8400-e29b-41d4-a716-446655440000";

describe("createTagCategorySchema", () => {
  const validCategory = {
    name: "Setups",
    type: "setup" as const,
  };

  it("accepts valid category", () => {
    const result = createTagCategorySchema.parse(validCategory);
    expect(result.name).toBe("Setups");
    expect(result.type).toBe("setup");
  });

  it("name is required: rejects empty string", () => {
    const result = createTagCategorySchema.safeParse({ ...validCategory, name: "" });
    expect(result.success).toBe(false);
  });

  it("name max 50 chars", () => {
    const result = createTagCategorySchema.safeParse({
      ...validCategory,
      name: "a".repeat(51),
    });
    expect(result.success).toBe(false);
  });

  it("name at exactly 50 chars is valid", () => {
    const result = createTagCategorySchema.parse({
      ...validCategory,
      name: "a".repeat(50),
    });
    expect(result.name).toHaveLength(50);
  });

  it.each(["setup", "mistake", "condition", "mental_state", "lifestyle", "custom"] as const)(
    "type accepts '%s'",
    (type) => {
      const result = createTagCategorySchema.parse({ ...validCategory, type });
      expect(result.type).toBe(type);
    }
  );

  it("type rejects invalid value", () => {
    const result = createTagCategorySchema.safeParse({ ...validCategory, type: "emotion" });
    expect(result.success).toBe(false);
  });

  it("color is optional", () => {
    const result = createTagCategorySchema.parse(validCategory);
    expect(result.color).toBeUndefined();
  });

  it("color accepts valid 6-digit hex", () => {
    const result = createTagCategorySchema.parse({ ...validCategory, color: "#ff5733" });
    expect(result.color).toBe("#ff5733");
  });

  it("color accepts valid 3-digit hex", () => {
    const result = createTagCategorySchema.parse({ ...validCategory, color: "#f00" });
    expect(result.color).toBe("#f00");
  });

  it("color rejects invalid hex", () => {
    const result = createTagCategorySchema.safeParse({ ...validCategory, color: "red" });
    expect(result.success).toBe(false);
  });

  it("color rejects hex without hash", () => {
    const result = createTagCategorySchema.safeParse({ ...validCategory, color: "ff5733" });
    expect(result.success).toBe(false);
  });

  it("exports tagCategoryTypes with all 6 values", () => {
    expect(tagCategoryTypes).toEqual([
      "setup", "mistake", "condition", "mental_state", "lifestyle", "custom",
    ]);
    expect(tagCategoryTypes).toHaveLength(6);
  });
});

describe("createTagSchema", () => {
  const validTag = {
    name: "Breakout",
    categoryId: validUUID,
  };

  it("accepts valid tag", () => {
    const result = createTagSchema.parse(validTag);
    expect(result.name).toBe("Breakout");
    expect(result.categoryId).toBe(validUUID);
  });

  it("name is required: rejects empty string", () => {
    const result = createTagSchema.safeParse({ ...validTag, name: "" });
    expect(result.success).toBe(false);
  });

  it("name max 50 chars", () => {
    const result = createTagSchema.safeParse({ ...validTag, name: "a".repeat(51) });
    expect(result.success).toBe(false);
  });

  it("categoryId must be UUID", () => {
    const result = createTagSchema.safeParse({ ...validTag, categoryId: "not-a-uuid" });
    expect(result.success).toBe(false);
  });

  it("color is optional", () => {
    const result = createTagSchema.parse(validTag);
    expect(result.color).toBeUndefined();
  });

  it("color accepts valid hex", () => {
    const result = createTagSchema.parse({ ...validTag, color: "#abc" });
    expect(result.color).toBe("#abc");
  });
});

describe("assignTagsSchema", () => {
  it("accepts valid assignment", () => {
    const result = assignTagsSchema.parse({
      tradeId: validUUID,
      tagIds: [validUUID],
    });
    expect(result.tradeId).toBe(validUUID);
    expect(result.tagIds).toHaveLength(1);
  });

  it("tradeId must be UUID", () => {
    const result = assignTagsSchema.safeParse({
      tradeId: "not-a-uuid",
      tagIds: [],
    });
    expect(result.success).toBe(false);
  });

  it("tagIds must be UUID array", () => {
    const result = assignTagsSchema.safeParse({
      tradeId: validUUID,
      tagIds: ["not-a-uuid"],
    });
    expect(result.success).toBe(false);
  });

  it("accepts empty tagIds array", () => {
    const result = assignTagsSchema.parse({
      tradeId: validUUID,
      tagIds: [],
    });
    expect(result.tagIds).toEqual([]);
  });

  it("accepts multiple valid UUIDs in tagIds", () => {
    const uuid2 = "660e8400-e29b-41d4-a716-446655440001";
    const result = assignTagsSchema.parse({
      tradeId: validUUID,
      tagIds: [validUUID, uuid2],
    });
    expect(result.tagIds).toHaveLength(2);
  });
});
