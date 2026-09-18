import { MockProvider } from "../providers/mock.providers.js";
const provider = new MockProvider();
export const generate = async (request) => {
    return provider.generate(request);
};
//# sourceMappingURL=generate.services.js.map