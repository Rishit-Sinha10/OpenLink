import Image, { type ImageProps } from "next/image";
import { Braces, Check, Gauge, KeyRound, Terminal } from "lucide-react";

import background from "@/public/background.png";
import { SectionHeading } from "./section-heading";

type Step = {
  id: "request" | "checks" | "route" | "generate" | "response";
  title: string;
  body: string;
  image: ImageProps["src"] | null;
  alt?: string;
  fullBleed?: boolean;
};

// Edit these cards in order. Numbers and placement update automatically.
// For a screenshot in public/request-flow/, use image: "/request-flow/send.webp".
// Add alt for meaningful images. Set fullBleed: true for a complete illustration
// that already includes its background. A null image shows a built-in example.
const STEPS: Step[] = [
  {
    id: "request",
    title: "Send a request",
    body: "Your app sends a prompt and a provider name to the OpenLink API.",
    image: null,
  },
  {
    id: "checks",
    title: "Check the request",
    body: "OpenLink checks your API key, rate limit, and request format.",
    image: null,
  },
  {
    id: "route",
    title: "Route the prompt",
    body: "OpenLink reads the provider field and routes your prompt to Gemini or Sarvam.",
    image: null,
  },
  {
    id: "generate",
    title: "Generate an answer",
    body: "The selected model processes your prompt and sends its answer to OpenLink.",
    image: null,
  },
  {
    id: "response",
    title: "Return the result",
    body: "OpenLink returns a consistent response and records usage for your request.",
    image: null,
  },
];

export function RequestFlow() {
  return (
    <section
      id="how-it-works"
      aria-label="How OpenLink works"
      className="w-full min-w-0 scroll-mt-24"
    >
      <SectionHeading
        title="Five steps."
        body="Follow a request from your application to an AI provider and back through OpenLink."
      />

      <ol className="mt-8 flex list-none flex-wrap justify-center gap-4 sm:mt-10">
        {STEPS.map((step, index) => (
          <li
            key={step.id}
            className={`@container flex w-full min-w-0 max-w-[460px] flex-col overflow-hidden rounded-[24px] bg-[#18181b] text-zinc-50 sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] ${index % 2 ? "sm:flex-col-reverse" : ""}`}
          >
            <StepImage step={step} />

            <div className="flex-1 p-[clamp(1.25rem,6cqw,1.875rem)]">
              <p className="text-[clamp(0.6875rem,2.9cqw,0.8125rem)] font-medium tracking-[0.11em] text-zinc-400 uppercase">
                Step {index + 1}
              </p>
              <h3 className="mt-3 text-[clamp(1.3rem,6.45cqw,1.875rem)] leading-[1.15] font-medium tracking-[-0.04em] text-balance">
                {step.title}
              </h3>
              <p className="mt-3 text-[clamp(0.875rem,3.8cqw,1.0625rem)] leading-[1.75] text-pretty text-zinc-300">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const IMAGE_SIZES =
  "(min-width: 1200px) 376px, (min-width: 1024px) 33vw, (min-width: 640px) 45vw, (min-width: 500px) 460px, calc(100vw - 40px)";

function StepImage({ step }: { step: Step }) {
  const full = Boolean(step.fullBleed && step.image);
  return (
    <div className="relative isolate grid aspect-[4/3] w-full shrink-0 place-items-center overflow-hidden bg-zinc-900">
      {!full && (
        <Image
          src={background}
          alt=""
          fill
          sizes={IMAGE_SIZES}
          className="-z-10 object-cover"
        />
      )}
      {step.image ? (
        <div className={full ? "absolute inset-0" : "absolute inset-[8%]"}>
          <Image
            src={step.image}
            alt={step.alt ?? ""}
            fill
            sizes={IMAGE_SIZES}
            className={full ? "object-cover" : "object-contain drop-shadow-lg"}
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="w-[84%] rounded-[5cqw] bg-[#0a0a0c] p-[5cqw] text-[clamp(0.72rem,3.6cqw,1rem)] leading-[1.45] font-medium tracking-[-0.016em] shadow-[0_8px_28px_#0002] ring-1 ring-white/10"
        >
          <ExamplePanel id={step.id} />
        </div>
      )}
    </div>
  );
}

// Temporary examples. Supplying an image above replaces the entire panel.
const CHECKS = [
  { icon: KeyRound, label: "API key" },
  { icon: Gauge, label: "Rate limit" },
  { icon: Braces, label: "Request body" },
];

function GeminiMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="size-[1.5em] text-indigo-400"
      fill="currentColor"
    >
      <path d="M16 3.5c1.15 6.35 5.15 10.35 12.5 12.5-7.35 1.15-11.35 5.15-12.5 12.5C14.85 21.15 10.85 17.15 3.5 16 10.85 13.85 14.85 9.85 16 3.5Z" />
    </svg>
  );
}

function ExamplePanel({ id }: { id: Step["id"] }) {
  const badge =
    "rounded-full bg-emerald-400/10 px-[0.8em] py-[0.25em] text-[0.8em] text-emerald-400";
  const row =
    "flex items-center gap-[0.7em] border-b border-white/10 py-[0.83em] last:border-0 last:pb-0";

  if (id === "checks") {
    return (
      <>
        <div className="mb-[0.5em] flex items-center justify-between">
          Gateway checks <span className={badge}>All passed</span>
        </div>
        {CHECKS.map(({ icon: Icon, label }) => (
          <div key={label} className={row}>
            <Icon className="size-[1.18em] text-zinc-400" />
            {label}
            <Check className="ml-auto size-[1.2em] text-emerald-400" />
          </div>
        ))}
      </>
    );
  }

  if (id === "route") {
    return (
      <>
        <p className="mb-[0.5em]">Provider registry</p>
        <div className={row}>
          <GeminiMark /> Gemini
          <span className={`ml-auto ${badge}`}>Selected</span>
        </div>
        <div className={row}>
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="size-[1.5em] text-orange-400"
          >
            <path
              d="M4 16h3m3-6v12m5-16v20m5-15v10m5-7v4m3-2h1"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2.5"
            />
          </svg>
          Sarvam
        </div>
      </>
    );
  }

  if (id === "generate") {
    return (
      <div className="flex flex-col gap-[1em]">
        <p className="flex items-center gap-[0.5em]">
          <GeminiMark /> Gemini
        </p>
        <p className="self-end rounded-[1em] rounded-br-sm bg-zinc-800 px-[1em] py-[0.6em] text-[0.93em]">
          Capital of India?
        </p>
        <p className="self-start rounded-[1em] rounded-bl-sm bg-indigo-400/15 px-[1em] py-[0.6em] text-[0.93em] text-indigo-100">
          New Delhi.
        </p>
      </div>
    );
  }

  const request = id === "request";
  const fields = Object.entries(
    request
      ? { provider: "gemini", prompt: "Capital of India?" }
      : {
          provider: "gemini",
          model: "gemini-3.6-flash",
          content: "New Delhi.",
        },
  );

  return (
    <>
      <div className="flex items-center gap-[0.6em] border-b border-white/10 pb-[0.95em]">
        {request ? (
          <>
            <span className={badge}>POST</span>
            <code className="text-[0.88em]">/api/v1/generate</code>
          </>
        ) : (
          <>
            <Terminal className="size-[1.2em] text-zinc-400" />
            Response <span className={`ml-auto ${badge}`}>200 OK</span>
          </>
        )}
      </div>
      <code className="mt-[1em] block text-[0.83em] leading-[1.85] tracking-[-0.035em] text-zinc-400">
        {"{"}
        {fields.map(([key, value], i) => (
          <span key={key} className="block pl-[1em]">
            <span className="text-sky-300">&quot;{key}&quot;</span>:{" "}
            <span className="text-emerald-300">&quot;{value}&quot;</span>
            {i < fields.length - 1 && ","}
          </span>
        ))}
        {"}"}
      </code>
    </>
  );
}
