import {
  SiTypescript,
  SiExpress,
  SiZod,
  SiNextdotjs,
  SiSupabase,
  SiPostgresql,
  SiRedis,
} from "@icons-pack/react-simple-icons";
import type { ComponentType } from "react";
type StackItem = {
  name: string;
  icon: ComponentType<{ size?: number; color?: string; className?: string }>;
};
const STACK: StackItem[] = [
  { name: "TypeScript", icon: SiTypescript },
  { name: "Express", icon: SiExpress },
  { name: "Zod", icon: SiZod },
  { name: "Next.js", icon: SiNextdotjs },
  { name: "Supabase", icon: SiSupabase },
  { name: "PostgreSQL", icon: SiPostgresql },
  { name: "Redis", icon: SiRedis },
];
function StackGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      className="flex shrink-0 items-center gap-2 pr-2"
      aria-hidden={hidden}
    >
      {STACK.map(({ name, icon: Icon }) => (
        <li
          key={name}
          className="flex items-center gap-2 whitespace-nowrap rounded-md border border-line bg-paper-soft px-3 py-1.5 font-mono text-[9.5px] text-ink-muted"
        >
          <Icon size={13} color="currentColor" aria-hidden />
          {name}
        </li>
      ))}
    </ul>
  );
}
export function TechSkill() {
  return (
    <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:gap-6">
      <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-subtle">
        Built with
      </span>
      <div
        className="group min-w-0 flex-1 overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)",
        }}
      >
        <div className="tech-marquee flex w-max group-hover:[animation-play-state:paused]">
          <StackGroup />
          <StackGroup hidden />
        </div>
      </div>

      <style>{`
        @keyframes tech-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .tech-marquee {
          animation: tech-marquee 35s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .tech-marquee { animation: none; }
        }
      `}</style>
    </div>
  );
}
