"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "./page-header";
import { SystemStatus } from "./system-status";
import { MetricCards } from "./metric-cards";
import { ActivityChart } from "./activity-chart";
import { ProviderHealth } from "./provider-health";
import { RequestsTable } from "./requests-table";
import { RequestDrawer } from "./request-drawer";
import { PERIODS } from "./data";
import type { PeriodKey, RequestRow } from "./data";

export function Overview() {
  const [period, setPeriod] = useState<PeriodKey>("24h");
  const [selected, setSelected] = useState<RequestRow | null>(null);

  return (
    <>
      <PageHeader
        path="/dashboard"
        title="Overview"
        description="Monitor your OpenLink API activity, providers, and system health."
      >
        <label className="relative">
          <span className="sr-only">Time range</span>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodKey)}
            className="appearance-none rounded border border-line bg-surface py-1.5 pr-8 pl-2.5 font-mono text-[12px] outline-none transition-colors hover:border-line-strong"
          >
            {PERIODS.map((p) => (
              <option key={p.key} value={p.key}>
                {p.selectLabel}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
            aria-hidden
          />
        </label>
      </PageHeader>

      <SystemStatus />
      <MetricCards />
      <div className="mt-5">
        <ActivityChart period={period} onPeriodChange={setPeriod} />
      </div>
      <ProviderHealth />
      <RequestsTable onSelect={setSelected} />
      <RequestDrawer row={selected} onClose={() => setSelected(null)} />
    </>
  );
}