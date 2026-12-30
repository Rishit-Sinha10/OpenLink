import Image, { type ImageProps } from "next/image";
import {
  Braces,
  Check,
  CircleCheck,
  KeyRound,
  Link2,
  LoaderCircle,
  Pause,
  Play,
  Terminal,
} from "lucide-react";
import landscape from "@/public/background.avif";
import { ProviderMentions } from "../provider-mentions";
import { ProviderMark } from "../provider-mark";
import { SectionHeading } from "./section-heading";

type Feature = {
  body: string;
  image: ImageProps["src"] | null;
  imageMode?: "background" | "full" | "screenshot";
  alt?: string;
  crop: string;
  Demo: () => React.ReactElement;
};

// Replace the copy and images here. A null image uses OpenLink's landscape.
// For scenery, set image to "/why-openlink/lake.webp" and keep the demo.
// For finished artwork, use imageMode: "full". For a UI screenshot over the
// landscape, use imageMode: "screenshot". Both replace the animated demo.
const FEATURES: Feature[] = [
  {
    body: "Send the same prompt to Gemini or Sarvam.",
    image: null,
    crop: "origin-[38%_0%] scale-[1.62]",
    Demo: ProviderDemo,
  },
  {
    body: "Read the answer from the content field for either provider.",
    image: null,
    crop: "origin-top-right scale-[1.65]",
    Demo: ResponseDemo,
  },
  {
    body: "Send a POST request with your preferred HTTP client.",
    image: null,
    crop: "origin-bottom-left scale-[1.5]",
    Demo: StackDemo,
  },
  {
    body: "Use one OpenLink key for both Gemini and Sarvam.",
    image: null,
    crop: "origin-bottom scale-[1.12]",
    Demo: KeysDemo,
  },
];

const hasDemo = (item: Feature) =>
  !item.image || !item.imageMode || item.imageMode === "background";

export function WhyOpenLink() {
  const animated = FEATURES.some(hasDemo);

  return (
    <section
      id="why-openlink"
      aria-labelledby="why-title"
      className="w-full min-w-0 scroll-mt-20 text-white  [clip-path:inset(0_-100vmax)]"
    >
      <div className="mx-auto border-white/[0.08] pb-8 [--inset:clamp(0.875rem,2.5vw,1.75rem)] md:pb-12">
        <header className="flex items-center justify-between gap-3 px-(--inset) pt-10 pb-7 md:pt-14 md:pb-10">
          <SectionHeading
            title="One gateway Multiple providers"
            body="Switch between AI providers without rewriting your application. One API key, one request format, and consistent responses."
          />
          {animated && (
            <label
              title="Pause or resume the animations"
              className="group grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 text-neutral-300 hover:bg-white/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-white motion-reduce:hidden"
            >
              <input
                type="checkbox"
                className="sr-only"
                aria-label="Pause animations"
              />
              <Pause aria-hidden className="size-4 group-has-checked:hidden" />
              <Play
                aria-hidden
                className="hidden size-4 group-has-checked:block"
              />
            </label>
          )}
        </header>
        <div className="grid border-b border-white/10 md:grid-cols-2">
          {FEATURES.map((item) => (
            <article
              key={item.body}
              className="flex min-w-0 flex-col border-t border-white/10 p-(--inset)"
            >
              <p className="mt-3 max-w-2xl text-[15px] leading-[1.65] font-normal tracking-[-0.015em] text-balance text-ink-muted sm:mt-4 sm:text-[17px] mt-8 mb-4">
                <ProviderMentions
                  text={item.body}
                  markClassName="text-emerald-300"
                />
              </p>
              <FeatureVisual item={item} />
            </article>
          ))}
        </div>
      </div>
      {animated && <style>{motion}</style>}
    </section>
  );
}

const sizes = "(min-width: 1104px) 480px, (min-width: 768px) 45vw, 93vw";

function FeatureVisual({ item }: { item: Feature }) {
  const { image, imageMode, alt, crop, Demo } = item;
  const inset = image && imageMode === "screenshot";
  const demo = hasDemo(item);
  return (
    <div className="@container relative isolate mt-auto grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[10px] bg-[#213940] ring-1 ring-inset ring-white/15 shadow-[0_12px_36px_-24px_rgba(0,0,0,0.8)]">
      <Image
        fill
        sizes={
          image && !inset
            ? sizes
            : "(min-width: 1104px) 820px, (min-width: 768px) 80vw, 155vw"
        }
        src={image && !inset ? image : landscape}
        alt={!demo && !inset ? (alt ?? "") : ""}
        className={`-z-10 object-cover ${image && !inset ? "" : crop}`}
      />
      {inset && (
        <div className="absolute inset-[10%]">
          <Image
            fill
            sizes={sizes}
            src={image}
            alt={alt ?? ""}
            className="object-contain drop-shadow-xl"
          />
        </div>
      )}
      {demo && (
        <div
          aria-hidden="true"
          data-demo=""
          className="grid size-full place-items-center bg-gradient-to-br from-[#0e1010]/35 via-black/10 to-[#0e1010]/30 text-[clamp(10px,2.68cqw,16px)] leading-[1.45] tracking-[-0.012em]"
        >
          <Demo />
        </div>
      )}
    </div>
  );
}

const panel =
  "rounded-[0.8em] bg-[#0e1010] shadow-[0_6px_24px_#05171524] ring-1 ring-white/10";
const row =
  "flex items-center justify-between gap-2 border-b border-white/10 py-[0.85em] @max-[285px]:py-[0.55em]";
const badge =
  "inline-flex items-center gap-[0.4em] rounded-full bg-emerald-400/10 px-[0.72em] py-[0.3em] text-[0.8em] font-medium text-emerald-400";

function ProviderDemo() {
  return (
    <div
      className={`${panel} w-[85%] px-[1.55em] py-[0.5em] @min-[360px]:w-[74%]`}
    >
      <div className={`${row} justify-start!`}>
        <Terminal className="size-[1.25em] text-sky-300" />
        <span className="text-[0.9em] font-semibold text-sky-300">POST</span>
        <code className="text-[0.94em]">/api/v1/generate</code>
      </div>
      <div className={row}>
        <span className="text-white/60">Provider</span>
        <div className="relative isolate grid grid-cols-2 rounded-[0.45em] bg-white/[0.09] p-[0.2em] text-center text-[0.9em]">
          <span className="ol-switch absolute inset-y-[0.2em] left-[0.2em] -z-10 w-[calc(50%-0.2em)] rounded-[0.32em] bg-[#0e1010]" />
          <span className="ol-first inline-flex items-center gap-[0.3em] px-[0.68em] py-[0.3em]">
            <ProviderMark
              provider="gemini"
              className="size-[1.1em] text-indigo-300"
            />
            Gemini
          </span>
          <span className="ol-second inline-flex items-center gap-[0.3em] px-[0.68em] py-[0.3em] text-white/55">
            <ProviderMark provider="sarvam" className="size-[1.1em]" />
            Sarvam
          </span>
        </div>
      </div>
      <div className={row}>
        <span className="text-white/60">Model</span>
        <span className="grid justify-items-end font-mono text-[0.9em]">
          <span className="ol-model-a col-start-1 row-start-1">
            gemini-3.6-flash
          </span>
          <span className="ol-model-b col-start-1 row-start-1 opacity-0">
            sarvam-105b
          </span>
        </span>
      </div>
      <div className="py-[0.85em]">
        <div className="mb-[0.4em] text-white/60">Prompt</div>
        Summarize the latest release notes.
      </div>
    </div>
  );
}

function ResponseDemo() {
  return (
    <div className="flex w-[85%] flex-col items-center @min-[360px]:w-[74%]">
      <div className={`${panel} w-full p-[1.55em]`}>
        <div className="mb-[0.85em] flex items-center gap-[0.6em]">
          <Braces className="size-[1.2em] text-sky-300" />
          <span className="text-white/70">Response</span>
          <span className={`${badge} ml-auto`}>200 OK</span>
        </div>
        <p className="text-[1.08em] leading-[1.7]">
          You can now{" "}
          <span className="ol-highlight rounded-[0.3em] bg-sky-400/20 px-[0.25em] py-[0.15em]">
            export reports
          </span>{" "}
          as CSV files from the dashboard.
        </p>
      </div>
      <div className="ol-result flex w-full flex-col items-center">
        <div className="h-[2em] w-px bg-white/70" />
        <div
          className={`${panel} flex w-[78%] items-center justify-between gap-1 rounded-[0.55em]! p-[0.65em]`}
        >
          <code className="rounded bg-white/[0.08] px-[0.5em] py-[0.3em] text-[0.87em]">
            response.content
          </code>
          <span className={badge}>
            <Check className="size-[1em]" />
            Parsed
          </span>
        </div>
      </div>
    </div>
  );
}

const tools = [
  ["Ruby", "Deno", "PHP", "Node.js", "Go", "Kotlin", "Rust"],
  ["Elixir", "Java", "Python", "cURL", "Bun", "C#", "Scala"],
  ["Django", "Rails", "Laravel", "Next.js", "Express", "Flask", "Spring"],
];

function StackDemo() {
  return (
    <div className="relative w-full min-w-0 @max-[285px]:-translate-y-[1em]">
      <div className="grid justify-center gap-[0.68em] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)]">
        {tools.map((line) => (
          <div
            key={line[0]}
            className="flex w-max justify-self-center gap-[0.65em]"
          >
            {line.map((name) => (
              <span
                key={name}
                className={`rounded-[0.42em] px-[0.95em] py-[0.56em] whitespace-nowrap ${name === "cURL" ? "ol-tool-a bg-white text-black" : "bg-[#0e1010] text-white/75"} ${name === "Node.js" ? "ol-tool-b" : ""} ${name === "Next.js" ? "ol-tool-c" : ""}`}
              >
                {name}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div
        className={`${panel} ol-sent absolute top-[116%] left-1/2 flex -translate-x-1/2 items-center gap-[0.7em] rounded-[0.55em]! px-[0.9em] py-[0.6em] whitespace-nowrap`}
      >
        <Terminal className="size-[1.2em] text-sky-300" />
        <span>POST /api/v1/generate</span>
        <span className={badge}>200 OK</span>
      </div>
    </div>
  );
}

function KeysDemo() {
  return (
    <div className={`${panel} w-[78%] p-[0.65em] @min-[360px]:w-[64%]`}>
      <div className="flex items-center gap-[0.85em] px-[0.65em] pt-[0.55em] pb-[1.1em]">
        <span className="grid size-[2.4em] place-items-center rounded-full bg-blue-600">
          <Link2 className="size-[1.4em] -rotate-45" />
        </span>
        <div>
          <div className="font-medium">OpenLink</div>
          <div className="flex items-center gap-[0.45em] text-[0.84em] text-white/60">
            <KeyRound className="size-[1.05em]" />
            •••• •••• ••••
          </div>
        </div>
        <span className={`${badge} ml-auto`}>Active</span>
      </div>
      {["Gemini", "Sarvam"].map((provider, i) => (
        <div
          key={provider}
          className="mt-[0.4em] flex items-center gap-[0.8em] rounded-[0.5em] bg-white/[0.07] p-[0.85em]"
        >
          <span className="grid size-[2.2em] place-items-center rounded-[0.5em] bg-[#0e1010]">
            <ProviderMark
              provider={provider}
              className={
                i === 0
                  ? "size-[1.65em] text-[#84aaff]"
                  : "size-[1.55em] text-orange-400"
              }
            />
          </span>
          <span>{provider}</span>
          <span
            className={`ml-auto grid items-center justify-items-end text-[0.83em] text-white/70 ${i ? "ol-key-b" : "ol-key-a"}`}
          >
            <span className="ol-ready col-start-1 row-start-1 flex items-center gap-[0.4em]">
              <CircleCheck className="size-[1.1em] text-emerald-400" />
              Connected
            </span>
            <span className="ol-checking col-start-1 row-start-1 flex items-center gap-[0.4em] text-blue-300 opacity-0">
              <LoaderCircle className="size-[1.1em] motion-safe:animate-spin" />
              Checking
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

// These loops run entirely in CSS. The default frame is also the reduced-motion view.
const motion = `
  @media (prefers-reduced-motion: no-preference) {
    .ol-switch { animation: ol-switch 6s ease-in-out infinite }
    .ol-first, .ol-second { animation: ol-tab 6s ease-in-out infinite }
    .ol-model-a, .ol-model-b { animation: ol-model 6s ease-in-out infinite }
    .ol-second, .ol-model-b { animation-delay: -3s }
    .ol-highlight { animation: ol-highlight 4.5s ease-in-out infinite }
    .ol-result { animation: ol-show 4.5s ease-in-out -0.7s infinite }
    .ol-key-a { --delay: -1.6s }
    .ol-key-b { --delay: -1.1s }
    .ol-ready { animation: ol-status 5s ease-in-out var(--delay) infinite }
    .ol-checking { animation: ol-status 5s ease-in-out var(--delay) infinite; --checking: 1; --ready: 0 }
    .ol-sent { animation: ol-show 3s ease-in-out -0.32s infinite }
    .ol-tool-a, .ol-tool-b, .ol-tool-c { animation: ol-tool 9s ease-in-out infinite }
    .ol-tool-b { animation-delay: -6s }
    .ol-tool-c { animation-delay: -3s }
    #why-openlink:has(input:checked) [data-demo] * { animation-play-state: paused }
  }

  @keyframes ol-switch {
    0%, 43%, 100% { transform: translateX(0) }
    50%, 93% { transform: translateX(100%) }
  }
  @keyframes ol-tab {
    0%, 43%, 100% { color: #fff }
    50%, 93% { color: #ffffff88 }
  }
  @keyframes ol-model {
    0%, 43%, 100% { opacity: 1; transform: translateY(0) }
    47%, 96% { opacity: 0; transform: translateY(-0.35em) }
  }
  @keyframes ol-highlight {
    0%, 65%, 100% { background: #38bdf833 }
    75%, 90% { background: transparent }
  }
  @keyframes ol-show {
    0%, 85%, 100% { opacity: 0; transform: translateY(0.5em) }
    10%, 73% { opacity: 1; transform: translateY(0) }
  }
  @keyframes ol-status {
    0%, 16%, 100% { opacity: var(--checking, 0) }
    20%, 96% { opacity: var(--ready, 1) }
  }
  @keyframes ol-tool {
    0%, 30%, 100% { color: #0e1010; background: white }
    33.33%, 96.66% { color: #ffffffbf; background: #0e1010 }
  }
`;
