import { describe, it, expect } from "vitest";
import { createAccountSchema } from "@/validations/account";

describe("createAccountSchema", () => {
  const validInput = {
    name: "Main Account",
    broker: "Interactive Brokers",
    accountType: "live" as const,
    initialBalance: "10000",
    currency: "USD",
  };

  it("accepts valid input with required fields", () => {
    const result = createAccountSchema.parse(validInput);
    expect(result.name).toBe("Main Account");
    expect(result.broker).toBe("Interactive Brokers");
  });

  it("name required: rejects empty string", () => {
    const result = createAccountSchema.safeParse({ ...validInput, name: "" });
    expect(result.success).toBe(false);
  });

  it("broker required: rejects empty string", () => {
    const result = createAccountSchema.safeParse({ ...validInput, broker: "" });
    expect(result.success).toBe(false);
  });

  it("accountType accepts 'live'", () => {
    const result = createAccountSchema.parse({ ...validInput, accountType: "live" });
    expect(result.accountType).toBe("live");
  });

  it("accountType accepts 'paper'", () => {
    const result = createAccountSchema.parse({ ...validInput, accountType: "paper" });
    expect(result.accountType).toBe("paper");
  });

  it("accountType accepts 'prop_firm'", () => {
    const result = createAccountSchema.parse({ ...validInput, accountType: "prop_firm" });
    expect(result.accountType).toBe("prop_firm");
  });

  it("accountType rejects invalid value", () => {
    const result = createAccountSchema.safeParse({ ...validInput, accountType: "demo" });
    expect(result.success).toBe(false);
  });

  it("name max 100 chars", () => {
    const result = createAccountSchema.safeParse({ ...validInput, name: "a".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("broker max 100 chars", () => {
    const result = createAccountSchema.safeParse({ ...validInput, broker: "b".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("prop firm fields are optional", () => {
    const result = createAccountSchema.parse(validInput);
    expect(result.targetProfit).toBeUndefined();
    expect(result.maxDrawdown).toBeUndefined();
    expect(result.challengeStartDate).toBeUndefined();
    expect(result.challengeEndDate).toBeUndefined();
  });

  it("accepts full prop firm account with all fields", () => {
    const result = createAccountSchema.parse({
      ...validInput,
      accountType: "prop_firm",
      targetProfit: "8000",
      maxDrawdown: "5000",
      challengeStartDate: "2024-01-01",
      challengeEndDate: "2024-03-31",
    });
    expect(result.targetProfit).toBe("8000");
    expect(result.maxDrawdown).toBe("5000");
    expect(result.challengeStartDate).toBe("2024-01-01");
    expect(result.challengeEndDate).toBe("2024-03-31");
  });

  it("rejects missing name", () => {
    const { name, ...noName } = validInput;
    const result = createAccountSchema.safeParse(noName);
    expect(result.success).toBe(false);
  });

  it("rejects missing broker", () => {
    const { broker, ...noBroker } = validInput;
    const result = createAccountSchema.safeParse(noBroker);
    expect(result.success).toBe(false);
  });
});
