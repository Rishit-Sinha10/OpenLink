import type { AIProvider } from "./provider.interface.js";
import { AppError } from "../errors/appError.js";
export class ProviderRegistry {
  private providers = new Map<string, AIProvider>();
  register(name: string, provider: AIProvider) {
    this.providers.set(name, provider);
  }
  get(name: string): AIProvider {
    const provider = this.providers.get(name);
    if (!provider) {
      throw new AppError(
        `Provider '${name}' is not supported`,
        404,
        "PROVIDER_NOT_SUPPORTED",
      );
    }
    return provider;
  }
}
