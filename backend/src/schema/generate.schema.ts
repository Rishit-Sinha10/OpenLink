import { z } from "zod";

const promptSchema = z.string().trim().min(1, "Prompt is required");

export const geminiGenerateSchema = z.object({
  prompt: promptSchema,
  provider: z.literal("gemini"),
});

export const sarvamGenerateSchema = z.object({
  prompt: promptSchema,
  provider: z.literal("sarvam"),
});

const mockGenerateSchema = z.object({
  prompt: promptSchema,
  provider: z.literal("mock"),
});

const defaultGenerateSchema = z.object({
  prompt: promptSchema,
  provider: z.undefined().optional(),
});

export const generateSchema = z.union([
  geminiGenerateSchema,
  sarvamGenerateSchema,
  mockGenerateSchema,
  defaultGenerateSchema,
]);
export type GenerateRequest = z.infer<typeof generateSchema>;
