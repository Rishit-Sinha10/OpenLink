import { z } from "zod";

const promptSchema = z.string().trim().min(1, "Prompt is required");
const providerSchema = z.string().trim().min(1, "Provider is required");

export const geminiGenerateSchema = z.object({
  prompt: promptSchema,
  provider: z.literal("gemini"),
});

export const sarvamGenerateSchema = z.object({
  prompt: promptSchema,
  provider: z.literal("sarvam"),
});

export const generateSchema = z.object({
  prompt: promptSchema,
  provider: providerSchema,
});

export type GenerateRequest = z.infer<typeof generateSchema>;
export type GenerateInput = GenerateRequest;
