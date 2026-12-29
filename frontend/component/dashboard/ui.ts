import { cva } from "class-variance-authority";

/**
 * Compact dashboard action styles adapted from the landing page hero actions:
 * primary = ink fill, secondary = white surface with a strong hairline border.
 */
export const buttonClass = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-ink text-white hover:bg-neutral-800",
        secondary:
          "border border-line-strong bg-surface text-ink hover:bg-paper-soft",
        outline:
          "border border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
        ghost: "text-ink-muted hover:bg-paper-soft hover:text-ink",
        danger:
          "border border-line bg-surface text-danger hover:border-danger/40 hover:bg-danger/5",
      },
      size: {
        sm: "h-8 gap-1.5 px-2.5 text-[12.5px]",
        md: "h-9 gap-2 px-3.5",
        lg: "h-10 gap-2 px-4 text-[13.5px]",
        icon: "size-9 p-0",
        iconSm: "size-8 p-0",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "md",
    },
  },
);

/** Shared form control styling for dashboard inputs and selects. */
export const fieldClass =
  "h-9 w-full rounded-lg border border-line bg-surface px-3 text-[13px] text-ink transition-colors outline-none placeholder:text-ink-subtle hover:border-line-strong focus:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-50";

/** Shared dashboard card surface. */
export const cardClass = "rounded-xl border border-line bg-surface";
