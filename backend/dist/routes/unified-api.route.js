import express from "express";
import { generateController } from "../controllers/generate.controller.js";
const router = express.Router();
router.post("/generate", generateController);
export default router;
//# sourceMappingURL=unified-api.route.js.map