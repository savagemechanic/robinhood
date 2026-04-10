"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { eq, and, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { goals, rules, progressLogs } from "@/db/schema";
import {
  createGoalSchema,
  createRuleSchema,
  logProgressSchema,
  type CreateGoalInput,
  type CreateRuleInput,
  type LogProgressInput,
} from "@/validations/progress";

async function getAuthUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");
  return session.user;
}

// ─── Goals ──────────────────────────────────────────────────────────

export async function createGoal(input: CreateGoalInput) {
  const user = await getAuthUser();
  const parsed = createGoalSchema.parse(input);

  await db.insert(goals).values({
    userId: user.id,
    name: parsed.name,
    metric: parsed.metric,
    targetValue: parsed.targetValue,
    period: parsed.period,
  });

  revalidatePath("/progress");
  return { success: true };
}

export async function updateGoal(id: string, input: Partial<CreateGoalInput>) {
  const user = await getAuthUser();
  const parsed = createGoalSchema.partial().parse(input);

  await db
    .update(goals)
    .set(parsed)
    .where(and(eq(goals.id, id), eq(goals.userId, user.id)));

  revalidatePath("/progress");
  return { success: true };
}

export async function deleteGoal(id: string) {
  const user = await getAuthUser();

  await db
    .delete(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, user.id)));

  revalidatePath("/progress");
  return { success: true };
}

export async function toggleGoal(id: string) {
  const user = await getAuthUser();

  const [goal] = await db
    .select({ isActive: goals.isActive })
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, user.id)));

  if (!goal) throw new Error("Goal not found");

  await db
    .update(goals)
    .set({ isActive: !goal.isActive })
    .where(and(eq(goals.id, id), eq(goals.userId, user.id)));

  revalidatePath("/progress");
  return { success: true };
}

export async function getGoals() {
  const user = await getAuthUser();

  return db
    .select()
    .from(goals)
    .where(eq(goals.userId, user.id))
    .orderBy(desc(goals.createdAt));
}

// ─── Rules ──────────────────────────────────────────────────────────

export async function createRule(input: CreateRuleInput) {
  const user = await getAuthUser();
  const parsed = createRuleSchema.parse(input);

  await db.insert(rules).values({
    userId: user.id,
    name: parsed.name,
    description: parsed.description ?? null,
  });

  revalidatePath("/progress");
  return { success: true };
}

export async function updateRule(id: string, input: CreateRuleInput) {
  const user = await getAuthUser();
  const parsed = createRuleSchema.parse(input);

  await db
    .update(rules)
    .set({ name: parsed.name, description: parsed.description ?? null })
    .where(and(eq(rules.id, id), eq(rules.userId, user.id)));

  revalidatePath("/progress");
  return { success: true };
}

export async function deleteRule(id: string) {
  const user = await getAuthUser();

  await db
    .delete(rules)
    .where(and(eq(rules.id, id), eq(rules.userId, user.id)));

  revalidatePath("/progress");
  return { success: true };
}

export async function toggleRule(id: string) {
  const user = await getAuthUser();

  const [rule] = await db
    .select({ isActive: rules.isActive })
    .from(rules)
    .where(and(eq(rules.id, id), eq(rules.userId, user.id)));

  if (!rule) throw new Error("Rule not found");

  await db
    .update(rules)
    .set({ isActive: !rule.isActive })
    .where(and(eq(rules.id, id), eq(rules.userId, user.id)));

  revalidatePath("/progress");
  return { success: true };
}

export async function getRules() {
  const user = await getAuthUser();

  return db
    .select()
    .from(rules)
    .where(eq(rules.userId, user.id))
    .orderBy(desc(rules.createdAt));
}

// ─── Progress Logs ──────────────────────────────────────────────────

export async function logProgress(input: LogProgressInput) {
  const user = await getAuthUser();
  const parsed = logProgressSchema.parse(input);

  // Check if a log already exists for this date
  const [existing] = await db
    .select({ id: progressLogs.id })
    .from(progressLogs)
    .where(
      and(
        eq(progressLogs.userId, user.id),
        eq(progressLogs.date, parsed.date)
      )
    );

  const rulesFollowed = parsed.rulesFollowed as Record<string, boolean>;

  if (existing) {
    await db
      .update(progressLogs)
      .set({
        rulesFollowed,
        notes: parsed.notes ?? null,
      })
      .where(eq(progressLogs.id, existing.id));
  } else {
    await db.insert(progressLogs).values({
      userId: user.id,
      date: parsed.date,
      rulesFollowed,
      notes: parsed.notes ?? null,
    });
  }

  revalidatePath("/progress");
  return { success: true };
}

export async function getProgressLogs(days: number = 30) {
  const user = await getAuthUser();

  return db
    .select()
    .from(progressLogs)
    .where(eq(progressLogs.userId, user.id))
    .orderBy(desc(progressLogs.date))
    .limit(days);
}

export async function getStreak() {
  const user = await getAuthUser();

  // Get active rule IDs
  const activeRules = await db
    .select({ id: rules.id })
    .from(rules)
    .where(and(eq(rules.userId, user.id), eq(rules.isActive, true)));

  const activeRuleIds = activeRules.map((r) => r.id);

  // No active rules = no streak to compute
  if (activeRuleIds.length === 0) return 0;

  // Get logs ordered by date descending
  const logs = await db
    .select({
      date: progressLogs.date,
      rulesFollowed: progressLogs.rulesFollowed,
    })
    .from(progressLogs)
    .where(eq(progressLogs.userId, user.id))
    .orderBy(desc(progressLogs.date));

  let streak = 0;

  for (const log of logs) {
    const followed = log.rulesFollowed as Record<string, boolean> | null;
    if (!followed) break;

    const allFollowed = activeRuleIds.every(
      (ruleId) => followed[ruleId] === true
    );

    if (allFollowed) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
