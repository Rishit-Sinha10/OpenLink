"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Boxes,
  Braces,
  Check,
  CircleDot,
  KeyRound,
  Network,
  Pause,
  Play,
  Server,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./section-heading";

type Provider = "gemini" | "sarvam";

type Stage = {
  id: string;
  title: string;
  detail: string;
  label: string;
  icon: LucideIcon;
  /** Lines of the live payload. A leading "+" highlights the line. */
  code: (provider: Provider) => string[];
};

const STEP_MS = 3200;

const PROVIDER_NAME: Record<Provider, string> = {
  gemini: "Gemini",
  sarvam: "Sarvam",
};

const STAGES: Stage[] = [
  {
    id: "application",
    title: "Application",
    detail:
      "Send a prompt and explicitly select gemini or sarvam in the JSON body.",
    label: "Your server",
    icon: Server,
    code: (p) => [
      "{",
      `+  "provider": "${p}",`,
      '  "prompt": "Summarize this ticket"',
      "}",
    ],
  },
  {
    id: "gateway",
    title: "OpenLink gateway",
    detail: "A single HTTP endpoint receives the request at /api/v1/generate.",
    label: "POST /api/v1/generate",
    icon: Network,
    code: () => ["+POST /api/v1/generate", "Content-Type: application/json"],
  },
  {
    id: "auth",
    title: "API key authentication",
    detail:
      "A gateway key is checked from the Authorization: Bearer header or x-api-key header.",
    label: "Your OpenLink key",
    icon: KeyRound,
    code: () => [
      "+Authorization: Bearer <your-openlink-key>",
      "// or",
      "x-api-key: <your-openlink-key>",
    ],
  },
  {
    id: "limits",
    title: "Request limits",
    detail:
      "Configured API-key limits or gateway defaults enforce per-minute request rates and daily quotas.",
    label: "Rate limit · daily quota",
    icon: CircleDot,
    code: () => [
      "+per-minute rate    ok",
      "+daily quota        ok",
      "// over limit: error envelope",
    ],
  },
  {
    id: "validation",
    title: "Request validation",
    detail:
      "The prompt and provider fields are validated before the provider is called.",
    label: "Validated request body",
    icon: Braces,
    code: () => [
      "+prompt     string   ok",
      "+provider   string   ok",
      "// invalid: error envelope",
    ],
  },
  {
    id: "registry",
    title: "Provider registry",
    detail:
      "The requested provider name is looked up in the registry. There is no automatic routing or fallback.",
    label: "Explicit provider selection",
    icon: Boxes,
    code: (p) => [
      `+registry.get("${p}")`,
      "// no automatic routing",
      "// no fallback",
    ],
  },
  {
    id: "adapter",
    title: "Provider adapter",
    detail:
      "The matching adapter applies its configured model and server-side provider credential.",
    label: "Provider-specific integration",
    icon: Workflow,
    code: (p) => [
      `+adapter      ${p}`,
      "model        configured",
      "credential   server-side",
    ],
  },
  {
    id: "provider",
    title: "Gemini or Sarvam",
    detail:
      "The request is sent only to the provider named by the application.",
    label: "Implemented integrations",
    icon: Network,
    code: (p) => [`+request -> ${p} only`],
  },
  {
    id: "response",
    title: "Normalized response",
    detail:
      "Success returns provider, model, and content. Errors use a consistent error.code and error.message envelope.",
    label: "One response shape",
    icon: Check,
    code: (p) => [
      "{",
      `+  "provider": "${p}",`,
      '+  "model": "...",',
      '+  "content": "..."',
      "}",
    ],
  },
];

const LAST = STAGES.length - 1;

function titleFor(stage: Stage, provider: Provider) {
  return stage.id === "provider" ? PROVIDER_NAME[provider] : stage.title;
}

export function ArchitectureFlow() {
  const [activeStage, setActiveStage] = useState(0);
  const [provider, setProvider] = useState<Provider>("gemini");
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const reduce = useReducedMotion();

  // Autoplay only while visible, not hovered/focused, and motion is allowed.
  const running = playing && inView && !hovered && !reduce;

  const stage = STAGES[activeStage];
  const ActiveIcon = stage.icon;
  const progress = (activeStage / LAST) * 100;

  const goTo = (index: number) =>
    setActiveStage(Math.min(LAST, Math.max(0, index)));
  const advance = () => setActiveStage((s) => (s >= LAST ? 0 : s + 1));

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeStage + 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeStage - 1);
    }
  };

  const fade = {
    duration: reduce ? 0 : 0.28,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="flex w-full min-w-0 scroll-mt-24 flex-col gap-8"
    >
      <SectionHeading
        title="A clear path through the gateway."
        body="Follow a request from your application to the provider and back. Each step is explicit and inspectable."
      />

      <div
        className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)] lg:gap-6"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <ol
          onKeyDown={onKeyDown}
          className="relative min-w-0 border-y border-line"
        >
          {/* Rail: base line, filled progress, and the travelling packet */}
          <span
            aria-hidden="true"
            className="absolute top-[28px] bottom-[28px] left-[17px] z-0 w-px bg-line-strong"
          >
            <motion.span
              className="absolute top-0 left-0 w-px bg-accent"
              initial={false}
              animate={{ height: `${progress}%` }}
              transition={{
                duration: reduce ? 0 : 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
            <motion.span
              className="absolute left-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
              initial={false}
              animate={{ top: `${progress}%` }}
              transition={{
                duration: reduce ? 0 : 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {!reduce && (
                <motion.span
                  className="absolute inset-0 rounded-full bg-accent"
                  animate={{ scale: [1, 2.6], opacity: [0.5, 0] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              )}
            </motion.span>
          </span>

          {STAGES.map((item, index) => {
            const Icon = item.icon;
            const selected = index === activeStage;
            const done = index < activeStage;

            return (
              <li key={item.id} className="relative z-[1]">
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-current={selected ? "step" : undefined}
                  className={`group relative flex w-full min-w-0 items-center gap-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selected
                      ? "text-foreground"
                      : done
                        ? "text-foreground/80"
                        : "text-subtle hover:text-foreground"
                  }`}
                >
                  <motion.span
                    className={`flex size-[35px] shrink-0 items-center justify-center border transition-colors ${
                      selected
                        ? "border-foreground bg-foreground text-background"
                        : done
                          ? "border-accent/50 bg-surface text-accent"
                          : "border-line bg-surface text-subtle"
                    }`}
                    animate={{ scale: selected && !reduce ? 1.06 : 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 26 }}
                    aria-hidden="true"
                  >
                    <Icon size={15} strokeWidth={1.7} />
                  </motion.span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-medium sm:text-[13px]">
                      {titleFor(item, provider)}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[9px] text-subtle">
                      {item.label}
                    </span>
                  </span>

                  {index < LAST ? (
                    <>
                      <ArrowDown
                        className="size-3.5 shrink-0 text-subtle sm:hidden"
                        aria-hidden="true"
                      />
                      <ArrowRight
                        className={`hidden size-3.5 shrink-0 transition-transform sm:block ${
                          selected
                            ? "translate-x-0 opacity-100"
                            : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-70"
                        }`}
                        aria-hidden="true"
                      />
                    </>
                  ) : (
                    <Check
                      className={`size-3.5 shrink-0 ${
                        selected ? "text-accent" : "text-subtle"
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  {/* Step timer: fills over STEP_MS, then advances */}
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 left-[47px] h-px bg-line"
                    >
                      {running ? (
                        <motion.span
                          key={`timer-${activeStage}`}
                          className="block h-full origin-left bg-accent"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: STEP_MS / 1000,
                            ease: "linear",
                          }}
                          onAnimationComplete={advance}
                        />
                      ) : (
                        <span className="block h-full w-full bg-accent/30" />
                      )}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        <aside
          className="flex min-h-[320px] flex-col justify-between border border-line bg-surface p-5 sm:p-6"
          aria-live={running ? "off" : "polite"}
          aria-atomic="true"
        >
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-[9px] tracking-[0.08em] text-subtle">
                Request step {String(activeStage + 1).padStart(2, "0")} of{" "}
                {String(STAGES.length).padStart(2, "0")}
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlaying((value) => !value)}
                  aria-label={
                    playing ? "Pause walkthrough" : "Play walkthrough"
                  }
                  className="flex size-6 items-center justify-center border border-line text-subtle transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {playing ? (
                    <Pause size={11} aria-hidden="true" />
                  ) : (
                    <Play size={11} aria-hidden="true" />
                  )}
                </button>
                <ActiveIcon
                  className="size-4 text-foreground"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${stage.id}-${provider}`}
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -6 }}
                transition={fade}
              >
                <h3 className="mt-5 text-[19px] font-semibold tracking-[-0.035em] text-foreground sm:text-[21px]">
                  {titleFor(stage, provider)}
                </h3>
                <p className="mt-2 text-[12px] leading-[1.75] text-subtle sm:text-[13px]">
                  {stage.detail}
                </p>

                <div className="mt-5 overflow-x-auto border border-line bg-background p-3 font-mono text-[10px] leading-[1.8] text-subtle">
                  {stage.code(provider).map((raw, i) => {
                    const highlight = raw.startsWith("+");
                    const text = highlight ? raw.slice(1) : raw;
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: reduce ? 0 : -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          ...fade,
                          delay: reduce ? 0 : 0.12 + i * 0.07,
                        }}
                        className={`whitespace-pre ${
                          highlight ? "text-foreground" : ""
                        }`}
                      >
                        {text}
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-3">
            <p className="min-w-0 truncate font-mono text-[9px] text-subtle">
              {stage.label}
            </p>

            {/* Provider switch: the request visibly changes with this choice */}
            <div
              role="group"
              aria-label="Provider used in the example request"
              className="flex shrink-0 border border-line"
            >
              {(Object.keys(PROVIDER_NAME) as Provider[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProvider(key)}
                  aria-pressed={provider === key}
                  className={`px-2 py-1 font-mono text-[9px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    provider === key
                      ? "bg-foreground text-background"
                      : "text-subtle hover:text-foreground"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
