"use client";
import { motion, useReducedMotion, type Variants } from "motion/react";

const PROVIDERS = [
  { name: "Gemini", model: "gemini-3.6-flash", mark: "spark" },
  { name: "Sarvam", model: "sarvam-105b", mark: "wave" },
] as const;

type Mark = (typeof PROVIDERS)[number]["mark"];

/* One orchestrated reveal: nodes appear left to right, once. */
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

function ProviderMark({ mark }: { mark: Mark }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className="size-7 shrink-0 text-ink"
      fill="none"
    >
      {mark === "spark" ? (
        <path
          d="M16 3.5c1.15 6.35 5.15 10.35 12.5 12.5-7.35 1.15-11.35 5.15-12.5 12.5C14.85 21.15 10.85 17.15 3.5 16 10.85 13.85 14.85 9.85 16 3.5Z"
          fill="currentColor"
        />
      ) : (
        <path
          d="M4 16h3m3-6v12m5-16v20m5-15v10m5-7v4m3-2h1"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      )}
    </svg>
  );
}

function Status({ still }: { still: boolean }) {
  return (
    <span
      role="img"
      aria-label="Integration live"
      className="relative flex size-2 shrink-0"
    >
      {!still && (
        <motion.span
          className="absolute inset-0 rounded-full bg-emerald-500"
          animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <span className="relative size-2 rounded-full bg-emerald-500" />
    </span>
  );
}

/* Straight arrow between nodes (horizontal on md+, vertical below). */
function Connector({
  delay,
  still,
  className = "",
}: {
  delay: number;
  still: boolean;
  className?: string;
}) {
  const dot = {
    duration: 1.4,
    delay,
    repeat: Infinity,
    repeatDelay: 2.4,
    ease: "linear" as const,
  };
  return (
    <div
      aria-hidden="true"
      className={`flex h-12 items-center justify-center text-ink-faint md:h-auto md:w-full ${className}`}
    >
      <svg
        viewBox="0 0 96 24"
        className="hidden h-6 w-full md:block"
        fill="none"
      >
        <path
          d="M1 12h88m0 0-6-6m6 6-6 6"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        {!still && (
          <motion.circle
            r="2"
            cy="12"
            fill="currentColor"
            initial={{ cx: 8, opacity: 0 }}
            animate={{ cx: [8, 84], opacity: [0, 1, 1, 0] }}
            transition={dot}
          />
        )}
      </svg>
      <svg viewBox="0 0 24 48" className="h-12 w-6 md:hidden" fill="none">
        <path
          d="M12 1v40m0 0-6-6m6 6 6-6"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        {!still && (
          <motion.circle
            r="2"
            cx="12"
            fill="currentColor"
            initial={{ cy: 6, opacity: 0 }}
            animate={{ cy: [6, 36], opacity: [0, 1, 1, 0] }}
            transition={dot}
          />
        )}
      </svg>
    </div>
  );
}

/* Desktop only: the gateway branches to each provider card (h-16 cards, gap-4 = 144px). */
function Fork({ still }: { still: boolean }) {
  const branches = [
    { d: "M0 72C44 72 44 32 88 32", y: [72, 52, 32], delay: 1.2 },
    { d: "M0 72C44 72 44 112 88 112", y: [72, 92, 112], delay: 1.6 },
  ];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 144"
      className="hidden h-36 w-full text-ink-faint md:block"
      fill="none"
    >
      {branches.map((b) => (
        <g key={b.d}>
          <path d={b.d} stroke="currentColor" strokeWidth="1.25" />
          <circle cx="90" cy={b.y[2]} r="2.5" fill="currentColor" />
          {!still && (
            <motion.circle
              r="2"
              fill="currentColor"
              initial={{ cx: 4, cy: 72, opacity: 0 }}
              animate={{ cx: [4, 44, 84], cy: b.y, opacity: [0, 1, 0] }}
              transition={{
                duration: 1.4,
                delay: b.delay,
                repeat: Infinity,
                repeatDelay: 2.4,
                ease: "easeInOut",
              }}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

export default function ProviderGateway() {
  const still = !!useReducedMotion();

  return (
    <section
      id="providers"
      aria-labelledby="providers-title"
      className="w-full"
    >
      <h2
        id="providers-title"
        className="mb-7 text-[clamp(1.7rem,3vw,2.25rem)] leading-tight font-semibold tracking-[-0.04em] text-ink"
      >
        One gateway. Multiple providers.
      </h2>

      <figure
        aria-label="Your app sends requests through OpenLink to Gemini or Sarvam."
        className="border-y border-line-strong bg-paper-soft/40 px-5 py-8 sm:px-10 sm:py-10"
      >
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="mx-auto grid max-w-4xl grid-cols-1 items-center justify-items-center md:grid-cols-[96px_minmax(48px,1fr)_168px_96px_minmax(0,1.4fr)] md:justify-items-stretch"
        >
          {/* Your app */}
          <motion.div
            variants={item}
            className="flex min-h-20 w-full max-w-[280px] flex-col items-center justify-center gap-2 border border-line bg-white px-3 py-3 md:max-w-none"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              className="size-7 text-ink"
              fill="none"
            >
              <rect
                x="3.5"
                y="6"
                width="25"
                height="20"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="m9 13 4 3-4 3m7 0h6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
            <span className="text-[12px] font-medium text-ink">Your app</span>
          </motion.div>

          <Connector delay={0.4} still={still} />

          {/* Gateway */}
          <motion.div
            variants={item}
            className="flex min-h-32 w-full max-w-[280px] flex-col items-center justify-center gap-3 bg-ink px-5 py-6 text-white md:max-w-none"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              className="size-8"
              fill="none"
            >
              <path
                d="M12.25 19.75 19.75 12.25m-11 3.5-2 2a5.5 5.5 0 0 0 7.78 7.78l2-2m3.94-6.06 2-2a5.5 5.5 0 0 0-7.78-7.78l-2 2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
            <span className="text-[14px] font-medium">OpenLink</span>
            <code className="border border-white/20 px-2 py-1 font-mono text-[10px] text-white/75">
              /v1/generate
            </code>
          </motion.div>

          <Fork still={still} />
          <Connector delay={1.2} still={still} className="md:hidden" />

          {/* Providers */}
          <div className="grid w-full max-w-[280px] grid-cols-2 gap-3 md:max-w-none md:grid-cols-1 md:gap-4">
            {PROVIDERS.map((p) => (
              <motion.div
                key={p.name}
                variants={item}
                className="relative flex min-h-24 flex-col items-center justify-center gap-2 border border-line bg-white px-3 py-3 md:h-16 md:min-h-0 md:flex-row md:justify-start md:gap-3 md:px-4"
              >
                <ProviderMark mark={p.mark} />
                <div className="flex min-w-0 flex-col items-center md:items-start">
                  <span className="text-[12px] font-medium text-ink">
                    {p.name}
                  </span>
                  <code className="max-w-full truncate font-mono text-[10px] text-ink-faint">
                    {p.model}
                  </code>
                </div>
                <span className="absolute top-2.5 right-2.5 md:static md:ml-auto">
                  <Status still={still} />
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </figure>
    </section>
  );
}
