import { PageHeader } from "./page-header";

export function SectionPlaceholder({
  path,
  title,
  description,
  hint,
}: {
  path: string;
  title: string;
  description: string;
  hint: string;
}) {
  return (
    <>
      <PageHeader path={path} title={title} description={description} />
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded border border-dashed border-line-strong bg-surface text-center">
        <p className="font-mono text-[13px] text-muted">{hint}</p>
        <p className="mt-1.5 font-mono text-[11px] text-faint">0 results</p>
      </div>
    </>
  );
}