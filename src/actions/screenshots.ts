"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { tradeScreenshots } from "@/db/schema";
import { eq, and, asc, sql } from "drizzle-orm";
import { put, del } from "@vercel/blob";
import { revalidatePath } from "next/cache";

export async function uploadScreenshot(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  const file = formData.get("file") as File;
  const tradeId = formData.get("tradeId") as string;

  if (!file || !tradeId) throw new Error("Missing file or tradeId");

  // Validate file type
  if (!file.type.startsWith("image/")) throw new Error("Only image files are allowed");

  // Max 5MB
  if (file.size > 5 * 1024 * 1024) throw new Error("File too large (max 5MB)");

  // Upload to Vercel Blob (or fall back to local storage for dev)
  let url: string;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`screenshots/${session.user.id}/${tradeId}/${file.name}`, file, {
      access: "public",
    });
    url = blob.url;
  } else {
    // Dev fallback: store as base64 data URL (not for production)
    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    url = `data:${file.type};base64,${base64}`;
  }

  // Get current max sort order
  const existing = await db
    .select({ maxOrder: sql<number>`COALESCE(MAX(${tradeScreenshots.sortOrder}), -1)` })
    .from(tradeScreenshots)
    .where(eq(tradeScreenshots.tradeId, tradeId));

  await db.insert(tradeScreenshots).values({
    tradeId,
    userId: session.user.id,
    url,
    filename: file.name,
    sortOrder: (existing[0]?.maxOrder ?? -1) + 1,
  });

  revalidatePath(`/trades/${tradeId}`);
  return { success: true, url };
}

export async function deleteScreenshot(screenshotId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  const screenshot = await db.query.tradeScreenshots.findFirst({
    where: and(
      eq(tradeScreenshots.id, screenshotId),
      eq(tradeScreenshots.userId, session.user.id),
    ),
  });

  if (!screenshot) throw new Error("Screenshot not found");

  // Delete from Vercel Blob if applicable
  if (screenshot.url.startsWith("https://") && process.env.BLOB_READ_WRITE_TOKEN) {
    try { await del(screenshot.url); } catch {}
  }

  await db.delete(tradeScreenshots)
    .where(and(eq(tradeScreenshots.id, screenshotId), eq(tradeScreenshots.userId, session.user.id)));

  revalidatePath(`/trades/${screenshot.tradeId}`);
  return { success: true };
}

export async function getScreenshotsForTrade(tradeId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  return db
    .select()
    .from(tradeScreenshots)
    .where(and(eq(tradeScreenshots.tradeId, tradeId), eq(tradeScreenshots.userId, session.user.id)))
    .orderBy(asc(tradeScreenshots.sortOrder));
}
