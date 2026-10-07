export type CodeLang = "ts" | "js" | "bash" | "json" | "text";

export type Block =
  | { t: "p"; text: string }
  | { t: "h3"; text: string }
  | { t: "code"; code: string; lang?: CodeLang; file?: string }
  | {
      t: "callout";
      tone: "note" | "tip" | "warn";
      title?: string;
      text: string;
    }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] };

export type DocSection = {
  label: string;
  blocks: Block[];
};

export type DocPage = {
  path: string;
  group: string;
  label: string;
  title: string;
  excerpt: string;
  keywords?: string[];
  sections: DocSection[];
};

export type DocTreeItem = {
  label: string;
  path: string;
  external?: boolean;
};

export type DocTree = { label: string; items: DocTreeItem[] };
