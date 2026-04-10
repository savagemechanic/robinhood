"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { tagCategories, tags, tradeTags } from "@/db/schema/tags";
import { auth } from "@/lib/auth";
import {
  createTagCategorySchema,
  updateTagCategorySchema,
  createTagSchema,
  updateTagSchema,
  assignTagsSchema,
} from "@/validations/tag";

async function getUserId(): Promise<string> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session.user.id;
}

const DEFAULT_CATEGORY_COLORS: Record<string, string> = {
  setup: "#3b82f6",
  mistake: "#ef4444",
  condition: "#f59e0b",
  mental_state: "#8b5cf6",
  lifestyle: "#10b981",
  custom: "#6b7280",
};

// ─── Tag Categories ──────────────────────────────────────────────

export async function createTagCategory(formData: FormData) {
  const userId = await getUserId();

  const parsed = createTagCategorySchema.parse({
    name: formData.get("name"),
    type: formData.get("type"),
    color: formData.get("color") || undefined,
  });

  const color = parsed.color ?? DEFAULT_CATEGORY_COLORS[parsed.type] ?? "#6b7280";

  const [category] = await db
    .insert(tagCategories)
    .values({
      userId,
      name: parsed.name,
      type: parsed.type,
      color,
    })
    .returning();

  revalidatePath("/settings");
  return category;
}

export async function updateTagCategory(id: string, formData: FormData) {
  const userId = await getUserId();

  const raw: Record<string, unknown> = {};
  const name = formData.get("name");
  const type = formData.get("type");
  const color = formData.get("color");
  if (name) raw.name = name;
  if (type) raw.type = type;
  if (color) raw.color = color;

  const parsed = updateTagCategorySchema.parse(raw);

  const [updated] = await db
    .update(tagCategories)
    .set(parsed)
    .where(and(eq(tagCategories.id, id), eq(tagCategories.userId, userId)))
    .returning();

  revalidatePath("/settings");
  return updated;
}

export async function deleteTagCategory(id: string) {
  const userId = await getUserId();

  // Cascade is handled by FK constraints (tags → tradeTags)
  await db
    .delete(tagCategories)
    .where(and(eq(tagCategories.id, id), eq(tagCategories.userId, userId)));

  revalidatePath("/settings");
}

// ─── Tags ────────────────────────────────────────────────────────

export async function createTag(formData: FormData) {
  const userId = await getUserId();

  const parsed = createTagSchema.parse({
    name: formData.get("name"),
    categoryId: formData.get("categoryId"),
    color: formData.get("color") || undefined,
  });

  const [tag] = await db
    .insert(tags)
    .values({
      userId,
      name: parsed.name,
      categoryId: parsed.categoryId,
      color: parsed.color ?? null,
    })
    .returning();

  revalidatePath("/settings");
  return tag;
}

export async function updateTag(id: string, formData: FormData) {
  const userId = await getUserId();

  const raw: Record<string, unknown> = {};
  const name = formData.get("name");
  const color = formData.get("color");
  if (name) raw.name = name;
  if (color) raw.color = color;

  const parsed = updateTagSchema.parse(raw);

  const [updated] = await db
    .update(tags)
    .set(parsed)
    .where(and(eq(tags.id, id), eq(tags.userId, userId)))
    .returning();

  revalidatePath("/settings");
  return updated;
}

export async function deleteTag(id: string) {
  const userId = await getUserId();

  // Cascade on tradeTags handled by FK constraint
  await db
    .delete(tags)
    .where(and(eq(tags.id, id), eq(tags.userId, userId)));

  revalidatePath("/settings");
}

// ─── Trade ↔ Tag Assignment ─────────────────────────────────────

export async function assignTagsToTrade(tradeId: string, tagIds: string[]) {
  await getUserId(); // auth check

  assignTagsSchema.parse({ tradeId, tagIds });

  // Replace strategy: delete all existing, insert new set
  await db.delete(tradeTags).where(eq(tradeTags.tradeId, tradeId));

  if (tagIds.length > 0) {
    await db.insert(tradeTags).values(
      tagIds.map((tagId) => ({ tradeId, tagId }))
    );
  }

  revalidatePath("/trades");
}

// ─── Queries ────────────────────────────────────────────────────

export async function getTagCategories() {
  const userId = await getUserId();

  const categories = await db.query.tagCategories.findMany({
    where: eq(tagCategories.userId, userId),
    with: {
      tags: true,
    },
    orderBy: (tc, { asc }) => [asc(tc.name)],
  });

  return categories;
}

export async function getTagsForTrade(tradeId: string) {
  const userId = await getUserId();

  const rows = await db.query.tradeTags.findMany({
    where: eq(tradeTags.tradeId, tradeId),
    with: {
      tag: {
        with: {
          category: true,
        },
      },
    },
  });

  // Filter to only tags owned by this user
  return rows
    .filter((row) => row.tag.userId === userId)
    .map((row) => ({
      ...row.tag,
      category: row.tag.category,
    }));
}
