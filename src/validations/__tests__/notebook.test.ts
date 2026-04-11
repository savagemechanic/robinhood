import { describe, it, expect } from "vitest";
import { createNotebookSchema } from "@/validations/notebook";

describe("createNotebookSchema", () => {
  it("accepts valid notebook with title", () => {
    const result = createNotebookSchema.parse({ title: "Weekly Review" });
    expect(result.title).toBe("Weekly Review");
  });

  it("title required: rejects empty string", () => {
    const result = createNotebookSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });

  it("title max 200 chars", () => {
    const result = createNotebookSchema.safeParse({ title: "a".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("title at exactly 200 chars is valid", () => {
    const result = createNotebookSchema.parse({ title: "a".repeat(200) });
    expect(result.title).toHaveLength(200);
  });

  it("content is optional record", () => {
    const result = createNotebookSchema.parse({ title: "Note" });
    expect(result.content).toBeUndefined();
  });

  it("content accepts Tiptap-style JSON object", () => {
    const tiptapContent = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Hello" }] }],
    };
    const result = createNotebookSchema.parse({
      title: "Note",
      content: tiptapContent,
    });
    expect(result.content).toEqual(tiptapContent);
  });

  it("plainText is optional", () => {
    const result = createNotebookSchema.parse({ title: "Note" });
    expect(result.plainText).toBeUndefined();
  });

  it("tags defaults to empty array", () => {
    const result = createNotebookSchema.parse({ title: "Note" });
    expect(result.tags).toEqual([]);
  });

  it("tags accepts string array", () => {
    const result = createNotebookSchema.parse({
      title: "Note",
      tags: ["psychology", "review"],
    });
    expect(result.tags).toEqual(["psychology", "review"]);
  });

  it("full valid notebook with all fields", () => {
    const result = createNotebookSchema.parse({
      title: "March Recap",
      content: { type: "doc", content: [] },
      plainText: "Great month overall",
      tags: ["recap", "monthly"],
    });
    expect(result.title).toBe("March Recap");
    expect(result.plainText).toBe("Great month overall");
    expect(result.tags).toHaveLength(2);
  });
});
