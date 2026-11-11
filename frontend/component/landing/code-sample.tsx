"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
// Adjust this path to wherever your SectionHeading lives.
import { SectionHeading } from "@/component/landing/section-heading";

const STEPS = [
  {
    n: "01",
    title: "Application",
    body: "Your server sends a prompt and names a provider.",
  },
  {
    n: "02",
    title: "OpenLink gateway",
    body: "Verifies the API key, enforces limits, validates the body.",
  },
  {
    n: "03",
    title: "Provider registry",
    body: "Resolves the provider name to a registered adapter.",
  },
  {
    n: "04",
    title: "Provider",
    body: "Calls the provider with a configured 30s timeout.",
  },
  {
    n: "05",
    title: "Response",
    body: "Returns one normalized shape and records usage metadata.",
  },
];

export function RequestFlow() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  // Start animations only once the section scrolls into view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      data-visible={visible}
      className="flow mx-auto w-full max-w-6xl px-6 py-24"
    >
      <SectionHeading
        title="A clear path through the gateway."
        body="Follow a request from your application to the provider and back. Each step is explicit and inspectable."
      />

      <ol className="flow-list mt-14">
        {STEPS.map((step, i) => (
          <li
            key={step.n}
            className="flow-step"
            style={{ "--i": i } as CSSProperties}
          >
            <span className="flow-node" aria-hidden="true" />

            <div className="flow-content">
              <span className="flow-num font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                {step.n}
              </span>
              <h3 className="flow-title">{step.title}</h3>
              <p className="flow-body">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <style>{`
        .flow {
          --node: 10px;
          --gap: 2.5rem;
          --flow-accent: var(--accent, var(--foreground));
          --flow-line: color-mix(in srgb, var(--foreground) 14%, transparent);
          --flow-dot: color-mix(in srgb, var(--foreground) 24%, transparent);
        }

        .flow-list {
          list-style: none;
          margin-left: 0;
          padding: 0;
          display: grid;
          gap: var(--gap);
        }

        /* ---------- Step (mobile: vertical) ---------- */
        .flow-step {
          position: relative;
          padding-left: 2rem;
          opacity: 0;
        }

        .flow-node {
          position: absolute;
          left: 0;
          top: 4px;
          width: var(--node);
          height: var(--node);
          border-radius: 9999px;
          background: var(--flow-dot);
        }

        /* base line + light sweep, from this dot to the next */
        .flow-step::before,
        .flow-step::after {
          content: "";
          position: absolute;
          left: calc(var(--node) / 2 - 0.5px);
          top: calc(4px + var(--node) + 6px);
          bottom: calc(-1 * var(--gap) + 2px);
          width: 1px;
        }
        .flow-step::before {
          background: var(--flow-line);
          transform: scaleY(0);
          transform-origin: top;
        }
        .flow-step::after {
          background-image: linear-gradient(to bottom, transparent, var(--flow-accent), transparent);
          background-size: 100% 40%;
          background-repeat: no-repeat;
          background-position: 0 -70%;
        }
        .flow-step:last-child::before,
        .flow-step:last-child::after {
          display: none;
        }

        /* ---------- Content ---------- */
        .flow-content {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .flow-title {
          font-size: 1.05rem;
          font-weight: 500;
          letter-spacing: -0.01em;
          color: var(--foreground);
        }
        .flow-body {
          font-size: 13.5px;
          line-height: 1.6;
          color: var(--muted);
          max-width: 28ch;
        }
        .flow-meta {
          margin-top: 0.4rem;
        }

        /* Hover: focus one step, soften the rest */
        .flow-step:hover .flow-content {
          transform: translateY(-2px);
        }
        .flow-list:hover .flow-step:not(:hover) .flow-content {
          opacity: 0.45;
        }

        /* ---------- Entrance + loop (only once visible) ---------- */
        .flow[data-visible="true"] .flow-step {
          animation: flow-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          animation-delay: calc(var(--i) * 110ms);
        }
        .flow[data-visible="true"] .flow-step::before {
          animation: flow-draw 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          animation-delay: calc(var(--i) * 110ms + 200ms);
        }
        .flow[data-visible="true"] .flow-step::after {
          animation: flow-sweep-y 6s linear infinite;
          animation-delay: calc(var(--i) * 600ms + 900ms);
        }
        .flow[data-visible="true"] .flow-node {
          animation: flow-pulse 6s ease-in-out infinite;
          animation-delay: calc(var(--i) * 600ms + 1100ms);
        }

        /* ---------- Desktop: horizontal ---------- */
        @media (min-width: 1024px) {
          .flow { --gap: 1.5rem; }

          .flow-list {
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 0 var(--gap);
          }

          .flow-step {
            padding-left: 0;
            padding-top: 1.75rem;
          }
          .flow-node { top: 0; }

          .flow-step::before,
          .flow-step::after {
            top: calc(var(--node) / 2 - 0.5px);
            left: calc(var(--node) + 6px);
            bottom: auto;
            width: calc(100% + var(--gap) - var(--node) - 12px);
            height: 1px;
          }
          .flow-step::before {
            transform: scaleX(0);
            transform-origin: left;
          }
          .flow-step::after {
            background-image: linear-gradient(to right, transparent, var(--flow-accent), transparent);
            background-size: 40% 100%;
            background-position: -70% 0;
          }
          .flow[data-visible="true"] .flow-step::before {
            animation-name: flow-draw-x;
          }
          .flow[data-visible="true"] .flow-step::after {
            animation-name: flow-sweep-x;
          }
        }

        /* ---------- Keyframes ---------- */
        @keyframes flow-in {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes flow-draw   { to { transform: scaleY(1); } }
        @keyframes flow-draw-x { to { transform: scaleX(1); } }

        @keyframes flow-sweep-y {
          0%        { background-position: 0 -70%; }
          14%, 100% { background-position: 0 170%; }
        }
        @keyframes flow-sweep-x {
          0%        { background-position: -70% 0; }
          14%, 100% { background-position: 170% 0; }
        }

        @keyframes flow-pulse {
          0% {
            background: var(--flow-dot);
            box-shadow: 0 0 0 0 transparent;
            transform: scale(1);
          }
          5%, 22% {
            background: var(--flow-accent);
            box-shadow:
              0 0 0 4px color-mix(in srgb, var(--flow-accent) 16%, transparent),
              0 0 14px color-mix(in srgb, var(--flow-accent) 50%, transparent);
            transform: scale(1.25);
          }
          40%, 100% {
            background: var(--flow-dot);
            box-shadow: 0 0 0 0 transparent;
            transform: scale(1);
          }
        }

        /* ---------- Reduced motion ---------- */
        @media (prefers-reduced-motion: reduce) {
          .flow .flow-step,
          .flow[data-visible="true"] .flow-step {
            animation: none;
            opacity: 1;
          }
          .flow .flow-step::before,
          .flow[data-visible="true"] .flow-step::before {
            animation: none;
            transform: none;
          }
          .flow .flow-step::after,
          .flow[data-visible="true"] .flow-step::after,
          .flow[data-visible="true"] .flow-node {
            animation: none;
          }
          .flow-content { transition: none; }
          .flow-step:hover .flow-content { transform: none; }
        }
      `}</style>
    </section>
  );
}
