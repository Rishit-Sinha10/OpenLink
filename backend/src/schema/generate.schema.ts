import { z } from "zod";

export const generateSchema = z.object({
  prompt: z.string().trim().min(1, "Prompt is required"),
  provider: z.string().trim().min(1, "Provider is required"),
});

export type GenerateInput = z.infer<typeof generateSchema>;