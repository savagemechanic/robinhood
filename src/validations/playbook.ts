import { z } from "zod";

export const createPlaybookSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().optional(),
  entryCriteria: z.string().optional(),
  exitRules: z.string().optional(),
  positionSizing: z.string().optional(),
  riskRules: z.string().optional(),
});

export type CreatePlaybookInput = z.infer<typeof createPlaybookSchema>;

export const assignPlaybookSchema = z.object({
  tradeId: z.string().uuid(),
  playbookIds: z.array(z.string().uuid()),
});

export type AssignPlaybookInput = z.infer<typeof assignPlaybookSchema>;
