import { createHighlighterCore } from "@shikijs/core";
import { createJavaScriptRegexEngine } from "@shikijs/engine-javascript";
import langBash from "@shikijs/langs/bash";
import langJson from "@shikijs/langs/json";
import langTypescript from "@shikijs/langs/typescript";
import themeGithubLight from "@shikijs/themes/github-light";

const LANGS = {
  ts: { grammar: langTypescript, name: "typescript" },
  bash: { grammar: langBash, name: "bash" },
  json: { grammar: langJson, name: "json" },
} as const;

let highlighterPromise: ReturnType<typeof createHighlighterCore> | null = null;

function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      langs: Object.values(LANGS).map((lang) => lang.grammar),
      themes: [themeGithubLight],
      engine: createJavaScriptRegexEngine(),
    });
  }
  return highlighterPromise;
}

export async function highlightDark(code: string, lang: string) {
  const entry = LANGS[lang as keyof typeof LANGS];
  if (!entry) return null;
  try {
    const highlighter = await getHighlighter();
    return highlighter.codeToHtml(code, {
      lang: entry.name,
      theme: "github-light",
    });
  } catch {
    return null;
  }
}
