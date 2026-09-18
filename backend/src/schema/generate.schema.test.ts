import { describe, expect, it } from "vitest";
import { generateSchema } from "./generate.schema.js";

describe("generateSchema", () => {
  it("accepts a valid sarvam request", () => {
    const result = generateSchema.safeParse({
      prompt: "Explain REST APIs",
      provider: "sarvam",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        prompt: "Explain REST APIs",
        provider: "sarvam",
      });
    }
  });

  it("accepts a valid gemini request", () => {
    const result = generateSchema.safeParse({
      prompt: "Explain REST APIs",
      provider: "gemini",
    });
    expect(result.success).toBe(true);
  });

  it("trims whitespace around the prompt", () => {
    const result = generateSchema.safeParse({
      prompt: "  Hello world  ",
      provider: "sarvam",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.prompt).toBe("Hello world");
    }
  });

  it("rejects an empty body", () => {
    const result = generateSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("rejects a missing prompt", () => {
    const result = generateSchema.safeParse({ provider: "gemini" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty/blank prompt", () => {
    const result = generateSchema.safeParse({ prompt: "", provider: "gemini" });
    expect(result.success).toBe(false);
    const blank = generateSchema.safeParse({
      prompt: "   ",
      provider: "gemini",
    });
    expect(blank.success).toBe(false);
  });

  it("rejects a non-string prompt", () => {
    const result = generateSchema.safeParse({ prompt: 123, provider: "gemini" });
    expect(result.success).toBe(false);
  });

  it("rejects a missing provider", () => {
    const result = generateSchema.safeParse({ prompt: "Hello" });
    expect(result.success).toBe(false);
  });

  it("rejects a non-string provider", () => {
    const result = generateSchema.safeParse({
      prompt: "Hello",
      provider: 42,
    });
    expect(result.success).toBe(false);
  });

  it("passes an unknown provider string to downstream rejection", () => {
    const result = generateSchema.safeParse({
      prompt: "Hello",
      provider: "unknown",
    });
    expect(result.success).toBe(true);
  });
});