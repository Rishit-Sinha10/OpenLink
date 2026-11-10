import type { DocPage, DocTree } from "./types";
import { DOC_OVERVIEW, DOC_QUICKSTART, DOC_ARCHITECTURE } from "./intro";
import {
  DOC_PROVIDERS,
  DOC_UNIFIED_API,
  DOC_RESPONSE_NORMALIZATION,
  DOC_ERROR_HANDLING,
  DOC_AUTHENTICATION,
} from "./core";
import {
  DOC_CHAT_COMPLETIONS,
  DOC_REF_PROVIDERS,
  DOC_REF_MODELS,
  DOC_REF_ERRORS,
} from "./reference";
import {
  DOC_ADD_PROVIDER,
  DOC_STREAMING,
  DOC_RETRIES,
  DOC_RATE_LIMITS,
  DOC_WEBHOOKS,
} from "./guides";
import { DOC_SDK_TYPESCRIPT, DOC_SDK_JAVASCRIPT, DOC_FAQ, DOC_CHANGELOG } from "./sdk";

export const DOC_PAGES: DocPage[] = [
  DOC_OVERVIEW,
  DOC_QUICKSTART,
  DOC_ARCHITECTURE,
  DOC_PROVIDERS,
  DOC_UNIFIED_API,
  DOC_RESPONSE_NORMALIZATION,
  DOC_ERROR_HANDLING,
  DOC_AUTHENTICATION,
  DOC_CHAT_COMPLETIONS,
  DOC_REF_PROVIDERS,
  DOC_REF_MODELS,
  DOC_REF_ERRORS,
  DOC_ADD_PROVIDER,
  DOC_STREAMING,
  DOC_RETRIES,
  DOC_RATE_LIMITS,
  DOC_WEBHOOKS,
  DOC_SDK_TYPESCRIPT,
  DOC_SDK_JAVASCRIPT,
  DOC_FAQ,
  DOC_CHANGELOG,
];

export const DOC_TREE: DocTree[] = [
  {
    label: "Introduction",
    items: [
      { label: "Overview", path: "/docs" },
      { label: "Quickstart", path: "/docs/quickstart" },
      { label: "Architecture", path: "/docs/architecture" },
    ],
  },
  {
    label: "Core Concepts",
    items: [
      { label: "Providers", path: "/docs/providers" },
      { label: "Unified API", path: "/docs/unified-api" },
      { label: "Response Normalization", path: "/docs/response-normalization" },
      { label: "Error Handling", path: "/docs/error-handling" },
      { label: "Authentication", path: "/docs/authentication" },
    ],
  },
  {
    label: "API Reference",
    items: [
      { label: "Chat Completions", path: "/docs/reference/chat-completions" },
      { label: "Providers", path: "/docs/reference/providers" },
      { label: "Models", path: "/docs/reference/models" },
      { label: "Errors", path: "/docs/reference/errors" },
    ],
  },
  {
    label: "Guides",
    items: [
      { label: "Add a Provider", path: "/docs/add-a-provider" },
      { label: "Streaming", path: "/docs/streaming" },
      { label: "Retries", path: "/docs/retries" },
      { label: "Rate Limits", path: "/docs/rate-limits" },
      { label: "Webhooks", path: "/docs/webhooks" },
    ],
  },
  {
    label: "SDK",
    items: [
      { label: "TypeScript", path: "/docs/sdk/typescript" },
      { label: "JavaScript", path: "/docs/sdk/javascript" },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "FAQ", path: "/docs/faq" },
      { label: "GitHub", path: "https://github.com/Rishit-Sinha10/OpenLink", external: true },
      { label: "Changelog", path: "/docs/changelog" },
    ],
  },
];

const byPath = new Map(DOC_PAGES.map((p) => [p.path, p]));

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/$/, "");

function withBaseUrl(value: unknown): unknown {
  if (typeof value === "string") {
    return value.replaceAll("https://api.openlink.dev", API_BASE);
  }
  if (Array.isArray(value)) {
    return value.map(withBaseUrl);
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, withBaseUrl(entry)]),
    );
  }
  return value;
}

export function getDocPage(slug?: string[]) {
  const parts = slug ?? [];
  const path = parts.length === 0 ? "/docs" : `/docs/${parts.join("/")}`;
  const page = byPath.get(path);
  return page ? (withBaseUrl(page) as typeof page) : null;
}

export function allPaths() {
  return DOC_PAGES.map((p) => {
    const segments = p.path.replace(/^\/docs/, "").split("/").filter(Boolean);
    return { slug: segments };
  });
}