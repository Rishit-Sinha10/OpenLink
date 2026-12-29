import { createHighlighterCore } from "@shikijs/core";
import { createJavaScriptRegexEngine } from "@shikijs/engine-javascript";
import langBash from "@shikijs/langs/bash";
import langJavascript from "@shikijs/langs/javascript";
import langJson from "@shikijs/langs/json";
import langTypescript from "@shikijs/langs/typescript";
import type { ThemeRegistration } from "shiki";

const LANGS = {
  ts: { grammar: langTypescript, name: "typescript" },
  js: { grammar: langJavascript, name: "javascript" },
  bash: { grammar: langBash, name: "bash" },
  json: { grammar: langJson, name: "json" },
} as const;

/**
 * Grayscale syntax theme for docs code blocks.
 * Every token resolves to a neutral on the same #0a0a0a ground, so code
 * carries hierarchy through weight and lightness only — never hue.
 */
const MONO_THEME: ThemeRegistration = {
  name: "openlink-mono",
  type: "dark",
  colors: {
    "editor.background": "#0a0a0a",
    "editor.foreground": "#ededed",
  },
  settings: [
    { settings: { foreground: "#EDEDED", background: "#0A0A0A" } },
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#6B6B6B", fontStyle: "italic" },
    },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "variable.language",
        "variable.language.this",
      ],
      settings: { foreground: "#D4D4D4" },
    },
    {
      scope: ["keyword.operator", "keyword.operator.assignment"],
      settings: { foreground: "#BDBDBD" },
    },
    {
      scope: [
        "string",
        "string.regexp",
        "string.template",
        "punctuation.definition.string",
      ],
      settings: { foreground: "#A3A3A3" },
    },
    {
      scope: [
        "constant.numeric",
        "constant.language",
        "constant.character",
        "constant.other",
      ],
      settings: { foreground: "#C7C7C7" },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call",
        "variable.function",
      ],
      settings: { foreground: "#FFFFFF" },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.other.inherited-class",
        "support.type",
        "support.class",
        "entity.name.tag",
      ],
      settings: { foreground: "#E5E5E5" },
    },
    {
      scope: [
        "variable",
        "variable.other",
        "meta.definition.variable",
        "variable.parameter",
      ],
      settings: { foreground: "#DEDEDE" },
    },
    {
      scope: [
        "variable.other.property",
        "variable.other.object.property",
        "meta.object-literal.key",
        "support.type.property-name",
        "support.type.property-name.json",
      ],
      settings: { foreground: "#BDBDBD" },
    },
    {
      scope: [
        "punctuation",
        "meta.brace",
        "punctuation.separator",
        "punctuation.terminator",
      ],
      settings: { foreground: "#7C7C7C" },
    },
    {
      scope: ["invalid", "invalid.illegal"],
      settings: { foreground: "#FFFFFF", fontStyle: "underline" },
    },
  ],
};

let highlighterPromise: ReturnType<typeof createHighlighterCore> | null = null;

function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      langs: Object.values(LANGS).map((lang) => lang.grammar),
      themes: [MONO_THEME],
      engine: createJavaScriptRegexEngine(),
    });
  }
  return highlighterPromise;
}

export async function highlightCode(code: string, lang: string) {
  const entry = LANGS[lang as keyof typeof LANGS];
  if (!entry) return null;
  try {
    const highlighter = await getHighlighter();
    return highlighter.codeToHtml(code, {
      lang: entry.name,
      theme: "openlink-mono",
    });
  } catch {
    return null;
  }
}
