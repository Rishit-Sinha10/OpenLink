export class MockProvider {
    async generate(request) {
        return {
            provider: "mock",
            content: `Mock response for: ${request.prompt}`,
        };
    }
}
//# sourceMappingURL=mock.providers.js.map