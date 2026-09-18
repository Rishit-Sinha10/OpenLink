import { z } from "zod";
export const generateSchema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  provider: z.string().optional(),
});
export type GenerateRequest = z.infer<typeof generateSchema>;
