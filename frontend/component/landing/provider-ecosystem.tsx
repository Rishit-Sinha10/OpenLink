import { SectionHeading } from "./section-heading";
const PROVIDERS = [
  {
    name: "Google Gemini",
    id: "gemini",
    model: "gemini-3.6-flash",
    accent: "#7d9dff",
    description:
      "General reasoning and multilingual prompts through the official Google Generative AI SDK.",
  },
  {
    name: "Sarvam AI",
    id: "sarvam",
    model: "sarvam-105b",
    accent: "#f0b36a",
    description:
      "Chat completions through Sarvam's endpoint, with its own key, model, and base URL settings.",
  },
];
export function ProviderEcosystem() {
  return (
    <section
      id="providers"
      className="flex w-full min-w-0 scroll-mt-20 flex-col gap-8 overflow-hidden"
    >
      <SectionHeading
        title="Different models. One steady interface."
        body="Connect to Gemini or Sarvam through one predictable request shape. Add another adapter without changing how your app calls the gateway."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {PROVIDERS.map((provider) => (
          <article
            key={provider.id}
            className="group relative overflow-hidden rounded-2xl border border-line bg-white p-5 transition-colors hover:border-line-strong hover:bg-paper-soft sm:p-6 md:p-7"
          >
            <span
              className="absolute inset-x-0 top-0 h-px opacity-60"
              style={{
                background: `linear-gradient(to right, transparent, ${provider.accent}, transparent)`,
              }}
              aria-hidden
            />
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="size-2.5 rounded-full shadow-[0_0_16px_currentColor]"
                    style={{ background: provider.accent }}
                    aria-hidden
                  />
                  <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-ink">
                    {provider.name}
                  </h3>
                </div>
                <p
                  className="mt-2 font-mono text-[11px]"
                  style={{ color: provider.accent }}
                >
                  {provider.model}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-lg text-[13px] leading-[1.75] text-ink-muted">
              {provider.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
