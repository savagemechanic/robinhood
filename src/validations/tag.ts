import { z } from "zod";

const hexColorRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export const tagCategoryTypes = [
  "setup",
  "mistake",
  "condition",
  "mental_state",
  "lifestyle",
  "custom",
] as const;

export const createTagCategorySchema = z.object({
  name: z.string().min(1, "Name is required").max(50, "Name is too long"),
  type: z.enum(tagCategoryTypes),
  color: z
    .string()
    .regex(hexColorRegex, "Must be a valid hex color")
    .optional(),
});

export const updateTagCategorySchema = createTagCategorySchema.partial();

export const createTagSchema = z.object({
  name: z.string().min(1, "Name is required").max(50, "Name is too long"),
  categoryId: z.string().uuid("Invalid category ID"),
  color: z
    .string()
    .regex(hexColorRegex, "Must be a valid hex color")
    .optional(),
});

export const updateTagSchema = z.object({
  name: z.string().min(1, "Name is required").max(50, "Name is too long").optional(),
  color: z
    .string()
    .regex(hexColorRegex, "Must be a valid hex color")
    .optional(),
});

export const assignTagsSchema = z.object({
  tradeId: z.string().uuid("Invalid trade ID"),
  tagIds: z.array(z.string().uuid("Invalid tag ID")),
});

export type CreateTagCategoryInput = z.infer<typeof createTagCategorySchema>;
export type UpdateTagCategoryInput = z.infer<typeof updateTagCategorySchema>;
export type CreateTagInput = z.infer<typeof createTagSchema>;
export type UpdateTagInput = z.infer<typeof updateTagSchema>;
export type AssignTagsInput = z.infer<typeof assignTagsSchema>;
