import { z } from "zod";

export const createAccountSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  broker: z.string().min(1, "Broker is required").max(100),
  accountType: z.enum(["live", "paper", "prop_firm"]),
  initialBalance: z.string(),
  currency: z.string(),
  // Prop firm fields (optional, only shown when accountType = prop_firm)
  targetProfit: z.string().optional(),
  maxDrawdown: z.string().optional(),
  challengeStartDate: z.string().optional(),
  challengeEndDate: z.string().optional(),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
