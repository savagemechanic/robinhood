"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { playbooks, tradePlaybooks } from "@/db/schema";
import { eq, and, asc, sql } from "drizzle-orm";
import {
  createPlaybookSchema,
  type CreatePlaybookInput,
} from "@/validations/playbook";

async function getAuthUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");
  return session.user;
}

export async function createPlaybook(input: CreatePlaybookInput) {
  const user = await getAuthUser();
  const parsed = createPlaybookSchema.parse(input);

  const [created] = await db
    .insert(playbooks)
    .values({
      userId: user.id,
      name: parsed.name,
      description: parsed.description ?? null,
      entryCriteria: parsed.entryCriteria ?? null,
      exitRules: parsed.exitRules ?? null,
      positionSizing: parsed.positionSizing ?? null,
      riskRules: parsed.riskRules ?? null,
    })
    .returning();

  revalidatePath("/playbooks");
  return { success: true, id: created.id };
}

export async function updatePlaybook(id: string, input: CreatePlaybookInput) {
  const user = await getAuthUser();
  const parsed = createPlaybookSchema.parse(input);

  await db
    .update(playbooks)
    .set({
      name: parsed.name,
      description: parsed.description ?? null,
      entryCriteria: parsed.entryCriteria ?? null,
      exitRules: parsed.exitRules ?? null,
      positionSizing: parsed.positionSizing ?? null,
      riskRules: parsed.riskRules ?? null,
      updatedAt: new Date(),
    })
    .where(and(eq(playbooks.id, id), eq(playbooks.userId, user.id)));

  revalidatePath("/playbooks");
  return { success: true };
}

export async function deletePlaybook(id: string) {
  const user = await getAuthUser();

  await db
    .delete(playbooks)
    .where(and(eq(playbooks.id, id), eq(playbooks.userId, user.id)));

  revalidatePath("/playbooks");
  return { success: true };
}

export async function getPlaybooks() {
  const user = await getAuthUser();

  const results = await db
    .select({
      id: playbooks.id,
      name: playbooks.name,
      description: playbooks.description,
      tradeCount: sql<number>`count(${tradePlaybooks.id})::int`,
    })
    .from(playbooks)
    .leftJoin(tradePlaybooks, eq(tradePlaybooks.playbookId, playbooks.id))
    .where(eq(playbooks.userId, user.id))
    .groupBy(playbooks.id)
    .orderBy(asc(playbooks.name));

  return results;
}

export async function getPlaybook(id: string) {
  const user = await getAuthUser();

  const results = await db
    .select({
      id: playbooks.id,
      name: playbooks.name,
      description: playbooks.description,
      entryCriteria: playbooks.entryCriteria,
      exitRules: playbooks.exitRules,
      positionSizing: playbooks.positionSizing,
      riskRules: playbooks.riskRules,
      createdAt: playbooks.createdAt,
      updatedAt: playbooks.updatedAt,
      tradeCount: sql<number>`count(${tradePlaybooks.id})::int`,
    })
    .from(playbooks)
    .leftJoin(tradePlaybooks, eq(tradePlaybooks.playbookId, playbooks.id))
    .where(and(eq(playbooks.id, id), eq(playbooks.userId, user.id)))
    .groupBy(playbooks.id);

  return results[0] ?? null;
}

export async function assignPlaybooksToTrade(
  tradeId: string,
  playbookIds: string[]
) {
  const user = await getAuthUser();

  // Verify all playbooks belong to the user
  const userPlaybooks = await db
    .select({ id: playbooks.id })
    .from(playbooks)
    .where(eq(playbooks.userId, user.id));

  const userPlaybookIds = new Set(userPlaybooks.map((p) => p.id));
  for (const pbId of playbookIds) {
    if (!userPlaybookIds.has(pbId)) {
      throw new Error("Playbook not found");
    }
  }

  // Delete existing assignments for this trade
  await db
    .delete(tradePlaybooks)
    .where(eq(tradePlaybooks.tradeId, tradeId));

  // Insert new assignments
  if (playbookIds.length > 0) {
    await db.insert(tradePlaybooks).values(
      playbookIds.map((playbookId) => ({
        tradeId,
        playbookId,
      }))
    );
  }

  revalidatePath("/trades");
  revalidatePath("/playbooks");
  return { success: true };
}
