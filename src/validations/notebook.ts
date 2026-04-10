import { z } from "zod";

export const createNotebookSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  content: z.record(z.string(), z.unknown()).optional(), // Tiptap JSON
  plainText: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export type CreateNotebookInput = z.infer<typeof createNotebookSchema>;
