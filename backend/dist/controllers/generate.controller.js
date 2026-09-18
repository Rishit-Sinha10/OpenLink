import { generate } from "../services/generate.services.js";
export const generateController = async (req, res) => {
    const result = await generate(req.body);
    res.json(result);
};
//# sourceMappingURL=generate.controller.js.map