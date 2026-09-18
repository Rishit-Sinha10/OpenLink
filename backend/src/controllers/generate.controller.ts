import type { Request, Response } from "express";
import { generateSchema } from "../schema/generate.schema.js";
import { generate } from "../services/generate.services.js";
export const generateController = async (req: Request, res: Response) => {
  const result = generateSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: "Invalid request",
      details: result.error.issues,
    });
  }
  const response = await generate({
    prompt: result.data.prompt,
    ...(result.data.provider !== undefined
      ? { provider: result.data.provider }
      : {}),
  });
  res.json(response);
};
