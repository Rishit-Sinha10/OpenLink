import type { Request, Response } from "express";
import { generate } from "../services/generate.services.js";
export const generateController = async (req: Request, res: Response) => {
  const result = await generate(req.body);
  res.json(result);
};
