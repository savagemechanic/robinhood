"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { notebooks } from "@/db/schema/notebooks";
import { eq, and, desc, sql } from "drizzle-orm";
import {
  createNotebookSchema,
  type CreateNotebookInput,
} from "@/validations/notebook";

async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session.user.id;
}

export async function createNotebook(input: CreateNotebookInput) {
  const userId = await getSessionUser();

  const parsed = createNotebookSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { title, content, plainText, tags } = parsed.data;

  const [result] = await db
    .insert(notebooks)
    .values({
      userId,
      title,
      content: content ?? null,
      plainText: plainText ?? null,
      tags: tags ?? [],
    })
    .returning({ id: notebooks.id });

  revalidatePath("/notebook");

  return { success: true, id: result.id };
}

export async function updateNotebook(id: string, input: CreateNotebookInput) {
  const userId = await getSessionUser();

  const parsed = createNotebookSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { title, content, plainText, tags } = parsed.data;

  const [result] = await db
    .update(notebooks)
    .set({
      title,
      content: content ?? null,
      plainText: plainText ?? null,
      tags: tags ?? [],
      updatedAt: new Date(),
    })
    .where(and(eq(notebooks.id, id), eq(notebooks.userId, userId)))
    .returning({ id: notebooks.id });

  if (!result) {
    throw new Error("Notebook not found");
  }

  revalidatePath("/notebook");
  revalidatePath(`/notebook/${id}`);

  return { success: true, id: result.id };
}

export async function deleteNotebook(id: string) {
  const userId = await getSessionUser();

  await db
    .delete(notebooks)
    .where(and(eq(notebooks.id, id), eq(notebooks.userId, userId)));

  revalidatePath("/notebook");

  return { success: true };
}

export async function getNotebooks(search?: string) {
  const userId = await getSessionUser();

  const conditions = [eq(notebooks.userId, userId)];

  if (search) {
    conditions.push(
      sql`${notebooks.plainText} ILIKE ${"%" + search + "%"}`
    );
  }

  return db
    .select()
    .from(notebooks)
    .where(and(...conditions))
    .orderBy(desc(notebooks.updatedAt));
}

export async function getNotebook(id: string) {
  const userId = await getSessionUser();

  const [notebook] = await db
    .select()
    .from(notebooks)
    .where(and(eq(notebooks.id, id), eq(notebooks.userId, userId)))
    .limit(1);

  return notebook ?? null;
}
