export type PeriodKey = "1h" | "24h" | "7d" | "30d";
export type MetricKey = "requests" | "latency" | "errors" | "tokens";

export const PERIODS: { key: PeriodKey; label: string; selectLabel: string }[] = [
  { key: "1h", label: "1H", selectLabel: "Last hour" },
  { key: "24h", label: "24H", selectLabel: "Last 24 hours" },
  { key: "7d", label: "7D", selectLabel: "Last 7 days" },
  { key: "30d", label: "30D", selectLabel: "Last 30 days" },
];

const POINTS: Record<PeriodKey, number> = {
  "1h": 12,
  "24h": 24,
  "7d": 28,
  "30d": 30,
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seriesFor(metric: MetricKey, period: PeriodKey): number[] {
  const m = METRICS[metric];
  const n = POINTS[period];
  const rand = mulberry32(m.seed * 100 + n);
  const out: number[] = [];
  let value = m.base * (0.9 + rand() * 0.2);
  for (let i = 0; i < n; i++) {
    value += (rand() - 0.45) * m.variance;
    value += m.trend * m.variance * 0.06;
    value = Math.max(value, m.base * 0.25);
    out.push(Math.round(value));
  }
  if (metric === "errors") {
    const spike = Math.floor(n * 0.62);
    out[spike] = Math.round(out[spike] * 4.5);
    if (spike + 1 < n) out[spike + 1] = Math.round(out[spike + 1] * 1.8);
  }
  return out;
}

export type Metric = {
  key: MetricKey;
  label: string;
  color: string;
  fill: string;
  base: number;
  variance: number;
  trend: number;
  seed: number;
  fmt: (n: number) => string;
};

export const METRICS: Record<MetricKey, Metric> = {
  requests: {
    key: "requests",
    label: "Requests",
    color: "#0a0a0a",
    fill: "rgba(10, 10, 10, 0.05)",
    base: 620,
    variance: 260,
    trend: 0.35,
    seed: 11,
    fmt: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n)}`),
  },
  latency: {
    key: "latency",
    label: "Latency",
    color: "#525252",
    fill: "rgba(82, 82, 82, 0.06)",
    base: 420,
    variance: 110,
    trend: -0.12,
    seed: 47,
    fmt: (n) => `${Math.round(n)} ms`,
  },
  errors: {
    key: "errors",
    label: "Errors",
    color: "#d97706",
    fill: "rgba(217, 119, 6, 0.07)",
    base: 12,
    variance: 18,
    trend: 0.2,
    seed: 89,
    fmt: (n) => `${Math.round(n)}`,
  },
  tokens: {
    key: "tokens",
    label: "Tokens",
    color: "#16a34a",
    fill: "rgba(22, 163, 74, 0.06)",
    base: 82000,
    variance: 42000,
    trend: 0.5,
    seed: 133,
    fmt: (n) => `${Math.round(n / 1000)}k`,
  },
};

export function labelsFor(period: PeriodKey): string[] {
  const n = POINTS[period];
  const out: string[] = [];
  if (period === "1h") {
    for (let i = n - 1; i >= 0; i--) {
      const t = 23 * 60 - i * 5;
      out.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
    }
  } else if (period === "24h") {
    for (let i = 0; i < n; i++) {
      out.push(`${String(i).padStart(2, "0")}:00`);
    }
  } else if (period === "7d") {
    const start = 20 - Math.floor(n / 4) + 1;
    for (let i = 0; i < n; i++) {
      const day = start + Math.floor(i / 4);
      const hh = `${(i % 4) * 6}`.padStart(2, "0");
      out.push(`Sep ${day} ${hh}:00`);
    }
  } else {
    const start = 20 - n + 1;
    for (let i = 0; i < n; i++) out.push(`Sep ${start + i}`);
  }
  return out;
}

export type CardMetric = {
  label: string;
  value: string;
  delta: string;
  good: boolean;
  unit?: string;
};

export const CARD_METRICS: CardMetric[] = [
  { label: "API Requests", value: "12,842", delta: "18.4%", good: true },
  { label: "Success Rate", value: "99.2", delta: "0.8%", good: true, unit: "%" },
  { label: "Avg Latency", value: "428", delta: "12.3%", good: true, unit: "ms" },
  { label: "Tokens", value: "1.84M", delta: "24.7%", good: true },
];

export type ProviderHealth = {
  name: string;
  model: string;
  status: "Operational";
  latency: string;
  requests: string;
  success: number;
  series: number[];
};

export const PROVIDERS: ProviderHealth[] = [
  {
    name: "Anthropic",
    model: "Claude",
    status: "Operational",
    latency: "382 ms",
    requests: "4,821",
    success: 99.6,
    series: [8, 12, 10, 14, 13, 17, 15, 19, 18, 22, 24, 21],
  },
  {
    name: "Google",
    model: "Gemini",
    status: "Operational",
    latency: "421 ms",
    requests: "5,214",
    success: 99.3,
    series: [6, 9, 11, 9, 13, 12, 16, 15, 18, 17, 20, 23],
  },
  {
    name: "Sarvam",
    model: "Sarvam AI",
    status: "Operational",
    latency: "511 ms",
    requests: "2,807",
    success: 98.9,
    series: [4, 6, 5, 8, 7, 9, 8, 11, 10, 12, 11, 13],
  },
];

export type RequestRow = {
  id: string;
  status: number;
  timestamp: string;
  provider: string;
  model: string;
  endpoint: string;
  latency: number;
  tokens: string;
  requestBody: Record<string, unknown>;
  responseBody: Record<string, unknown>;
};

export const REQUESTS: RequestRow[] = [
  {
    id: "req_01J8F2kQb9LpVx7Rn3TzAu6",
    status: 200,
    timestamp: "23:41:08",
    provider: "Anthropic",
    model: "claude-sonnet",
    endpoint: "/v1/chat",
    latency: 382,
    tokens: "842",
    requestBody: {
      model: "claude-sonnet",
      messages: [
        { role: "user", content: "Summarize the quarterly metrics and flag any anomalies." },
      ],
    },
    responseBody: {
      id: "msg_01J8F2mX9",
      content: [
        { type: "text", text: "Revenue is up 14.2% QoQ. Latency p95 improved 22%…" },
      ],
      usage: { input_tokens: 421, output_tokens: 421 },
    },
  },
  {
    id: "req_01J8F2kQb9LpVx7Rn3TzAu7",
    status: 200,
    timestamp: "23:40:52",
    provider: "Google",
    model: "gemini-2.5-pro",
    endpoint: "/v1/chat",
    latency: 421,
    tokens: "1.2k",
    requestBody: {
      model: "gemini-2.5-pro",
      messages: [{ role: "user", content: "Draft a release note for v2.4." }],
    },
    responseBody: {
      id: "msg_01J8F2nZ2",
      content: [{ type: "text", text: "What's new in v2.4 — this release ships the unified…" }],
      usage: { input_tokens: 512, output_tokens: 688 },
    },
  },
  {
    id: "req_01J8F2kQb9LpVx7Rn3TzAu8",
    status: 429,
    timestamp: "23:39:31",
    provider: "Sarvam",
    model: "sarvam-m",
    endpoint: "/v1/chat",
    latency: 812,
    tokens: "421",
    requestBody: {
      model: "sarvam-m",
      messages: [{ role: "user", content: "Translate this passage to Tamil." }],
    },
    responseBody: {
      error: { message: "Rate limit exceeded. Retry after 1.5s." },
    },
  },
  {
    id: "req_01J8F2kQb9LpVx7Rn3TzAu9",
    status: 200,
    timestamp: "23:38:44",
    provider: "Anthropic",
    model: "claude-sonnet",
    endpoint: "/v1/chat",
    latency: 391,
    tokens: "672",
    requestBody: {
      model: "claude-sonnet",
      messages: [{ role: "user", content: "Classify this support ticket." }],
    },
    responseBody: {
      id: "msg_01J8F2qB4",
      content: [{ type: "text", text: "Ticket #4821 → billing, priority medium." }],
      usage: { input_tokens: 340, output_tokens: 332 },
    },
  },
  {
    id: "req_01J8F2kQb9LpVx7Rn3TzAuA",
    status: 200,
    timestamp: "23:37:05",
    provider: "Anthropic",
    model: "claude-haiku",
    endpoint: "/v1/chat",
    latency: 214,
    tokens: "210",
    requestBody: {
      model: "claude-haiku",
      messages: [{ role: "user", content: "Extract the key entities from this paragraph." }],
    },
    responseBody: {
      id: "msg_01J8F2rD6",
      content: [{ type: "text", text: 'Entities: { "org": "Acme Corp", "person": "Ada" }' }],
      usage: { input_tokens: 112, output_tokens: 98 },
    },
  },
  {
    id: "req_01J8F2kQb9LpVx7Rn3TzAuB",
    status: 500,
    timestamp: "23:36:18",
    provider: "Sarvam",
    model: "sarvam-m",
    endpoint: "/v1/chat",
    latency: 1204,
    tokens: "0",
    requestBody: {
      model: "sarvam-m",
      messages: [{ role: "user", content: "Summarize the attached transcript." }],
    },
    responseBody: {
      error: { message: "upstream_timeout", detail: "Sarvam API timed out after 1200ms." },
    },
  },
  {
    id: "req_01J8F2kQb9LpVx7Rn3TzAuC",
    status: 200,
    timestamp: "23:34:55",
    provider: "Google",
    model: "gemini-2.5-flash",
    endpoint: "/v1/chat",
    latency: 358,
    tokens: "514",
    requestBody: {
      model: "gemini-2.5-flash",
      messages: [{ role: "user", content: "Give me three taglines for an AI gateway." }],
    },
    responseBody: {
      id: "msg_01J8F2tG8",
      content: [{ type: "text", text: "1. One API, every model. 2. Ship AI without vendor lock-in…" }],
      usage: { input_tokens: 204, output_tokens: 310 },
    },
  },
  {
    id: "req_01J8F2kQb9LpVx7Rn3TzAuD",
    status: 429,
    timestamp: "23:32:10",
    provider: "Google",
    model: "gemini-2.5-pro",
    endpoint: "/v1/chat",
    latency: 611,
    tokens: "132",
    requestBody: {
      model: "gemini-2.5-pro",
      messages: [{ role: "user", content: "Rewrite the summary at grade 9 reading level." }],
    },
    responseBody: {
      error: { message: "Rate limit exceeded. Retry after 2.2s." },
    },
  },
];

export function statusLabel(status: number) {
  if (status >= 200 && status < 300) return "OK";
  if (status === 429) return "Rate Limited";
  if (status >= 500) return "Server Error";
  if (status >= 400) return "Client Error";
  return "Unknown";
}