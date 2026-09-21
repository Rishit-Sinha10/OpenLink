import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PROVIDERS } from "./data";
import { SectionTitle } from "./section-title";

function successClass(success: number) {
  if (success >= 99.5) return "text-ok";
  if (success >= 98.5) return "text-warn";
  return "text-danger";
}

function Spark({ values }: { values: number[] }) {
  const max = Math.max(...values);
  return (
    <div className="flex h-9 items-end gap-[3px]" aria-hidden>
      {values.map((v, i) => (
        <span
          key={i}
          className="flex-1 rounded-[1px]"
          style={{
            height: `${Math.max((v / max) * 100, 8)}%`,
            background: i === values.length - 1 ? "#0a0a0a" : "#e5e5e5",
          }}
        />
      ))}
    </div>
  );
}

export function ProviderHealth() {
  return (
    <section className="mt-8">
      <SectionTitle
        title="Provider Health"
        subtitle="Status and throughput per connected provider."
      />
      <div className="grid gap-3 md:grid-cols-3">
        {PROVIDERS.map((provider) => (
          <article
            key={provider.name}
            className="rounded border border-line bg-surface p-4"
          >
            <div className="flex items-center gap-3">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-foreground font-mono text-sm font-medium text-background"
                aria-hidden
              >
                {provider.name.charAt(0)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium">{provider.name}</p>
                <p className="truncate font-mono text-[11px] text-subtle">
                  {provider.model}
                </p>
              </div>
              <span className="ml-auto flex items-center gap-1.5 font-mono text-[11px] text-ok">
                <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden />
                {provider.status}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-line py-3">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                  Latency
                </dt>
                <dd className="mt-1 font-mono text-[12px] font-medium tabular-nums">
                  {provider.latency}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                  Requests
                </dt>
                <dd className="mt-1 font-mono text-[12px] font-medium tabular-nums">
                  {provider.requests}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                  Success
                </dt>
                <dd
                  className={`mt-1 font-mono text-[12px] font-medium tabular-nums ${successClass(provider.success)}`}
                >
                  {provider.success.toFixed(1)}%
                </dd>
              </div>
            </dl>

            <div className="mt-3">
              <Spark values={provider.series} />
            </div>

            <Link
              href="/providers"
              className="mt-4 flex items-center justify-center gap-1.5 rounded border border-line py-1.5 text-[12px] font-medium text-muted transition-colors hover:bg-neutral-100 hover:text-foreground"
            >
              View details
              <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}