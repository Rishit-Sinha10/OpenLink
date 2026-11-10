"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { SectionHeading } from "./section-heading";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/$/, "");
type Provider = "gemini" | "sarvam";
type Language = "cURL" | "JavaScript" | "TypeScript";

const MODELS: Record<Provider, string> = {
  gemini: "gemini-3.6-flash",
  sarvam: "sarvam-105b",
};

function getExamples(provider: Provider): Record<Language, string> {
  const url = `${API_BASE_URL}/api/v1/generate`;
  const requestBody = JSON.stringify(
    {
      prompt: "Explain idempotency in one sentence.",
      provider,
    },
    null,
    2,
  );

  return {
    cURL: `curl --request POST \\
  --url "${url}" \\
  --header "Authorization: Bearer $OPENLINK_API_KEY" \\
  --header "Content-Type: application/json" \\
  --data '${requestBody}'`,
    JavaScript: `const response = await fetch("${url}", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.OPENLINK_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    prompt: "Explain idempotency in one sentence.",
    provider: "${provider}",
  }),
});

if (!response.ok) {
  throw new Error(\`OpenLink returned HTTP \${response.status}\`);
}

const result = await response.json();
console.log(result);`,
    TypeScript: `type GenerateResponse = {
  provider: string;
  model: string;
  content: string;
};

const response = await fetch("${url}", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.OPENLINK_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    prompt: "Explain idempotency in one sentence.",
    provider: "${provider}",
  }),
});

if (!response.ok) {
  throw new Error(\`OpenLink returned HTTP \${response.status}\`);
}

const result: GenerateResponse = await response.json();
console.log(result.content);`,
  };
}

const LANGUAGES: Language[] = ["cURL", "JavaScript", "TypeScript"];

export function QuickStart() {
  const [provider, setProvider] = useState<Provider>("gemini");
  const [language, setLanguage] = useState<Language>("cURL");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const examples = getExamples(provider);
  const code = examples[language];

  async function copyExample() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <section
      id="quickstart"
      className="flex w-full min-w-0 scroll-mt-24 flex-col gap-8"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          title="A working request, in your language."
          body="Create an OpenLink API key, keep it on your server, then send a prompt with the provider you want to call."
        />
        <Link
          href="/docs/quickstart"
          className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-ink-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
        >
          Read the quickstart
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div className="min-w-0 overflow-hidden rounded-lg border border-[#303030] bg-[#0A0A0A] text-[#FAFAFA]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] px-4 py-3 sm:px-5">
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Choose a provider"
          >
            {(["gemini", "sarvam"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setProvider(value);
                  setCopied(false);
                  setCopyError(false);
                }}
                aria-pressed={provider === value}
                className={`rounded-sm px-2.5 py-1.5 font-mono text-[10px] capitalize transition-colors ${
                  provider === value
                    ? "bg-[#262626] text-white"
                    : "text-[#A3A3A3] hover:text-white"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <span className="font-mono text-[9px] text-[#737373]">
            POST /api/v1/generate
          </span>
        </div>

        <div className="flex min-w-0 flex-col lg:flex-row">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3 border-b border-[#262626] px-4 py-3 sm:px-5">
              <div
                className="flex min-w-0 flex-wrap gap-x-4 gap-y-2"
                role="tablist"
                aria-label="Code language"
              >
                {LANGUAGES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    id={`example-tab-${value.toLowerCase()}`}
                    aria-selected={language === value}
                    aria-controls="example-code-panel"
                    onClick={() => {
                      setLanguage(value);
                      setCopied(false);
                      setCopyError(false);
                    }}
                    className={`font-mono text-[10px] transition-colors ${
                      language === value
                        ? "text-white"
                        : "text-[#737373] hover:text-[#D4D4D4]"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={copyExample}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#404040] px-2.5 py-1.5 font-mono text-[9px] text-[#D4D4D4] transition-colors hover:border-[#737373] hover:text-white"
                aria-label={copied ? "Code copied" : "Copy code example"}
              >
                {copied ? (
                  <Check className="size-3" aria-hidden />
                ) : (
                  <Copy className="size-3" aria-hidden />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div
              id="example-code-panel"
              role="tabpanel"
              aria-labelledby={`example-tab-${language.toLowerCase()}`}
              className="min-w-0"
            >
              <pre className="max-w-full overflow-x-auto p-4 font-mono text-[10px] leading-[1.8] text-[#D4D4D4] sm:p-5 sm:text-[11px]">
                <code>{code}</code>
              </pre>
            </div>
            <div className="min-h-8 border-t border-[#262626] px-4 py-2 sm:px-5">
              {copyError ? (
                <p role="alert" className="font-mono text-[9px] text-[#D4D4D4]">
                  Clipboard access failed. Select the code and copy it manually.
                </p>
              ) : (
                <p
                  role="status"
                  className="font-mono text-[9px] text-[#737373]"
                >
                  {copied ? "Code example copied to clipboard." : "\u00a0"}
                </p>
              )}
            </div>
          </div>

          <aside className="min-w-0 border-t border-[#262626] bg-[#101010] p-4 lg:w-[320px] lg:shrink-0 lg:border-t-0 lg:border-l sm:p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#737373]">
              Expected success shape
            </p>
            <p className="mt-2 font-mono text-[9px] text-[#A3A3A3]">
              200 / application/json
            </p>
            <pre className="mt-4 overflow-x-auto font-mono text-[10px] leading-[1.8] text-[#D4D4D4]">
              <code>{`{
  "provider": "${provider}",
  "model": "${MODELS[provider]}",
  "content": "<generated text>"
}`}</code>
            </pre>
          </aside>
        </div>
      </div>
    </section>
  );
}
