import type { ReactNode } from "react";
import { ArrowLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { navigate } from "./router";

// Presentational primitives for the Clawnify app design system (DESIGN.md):
// white surfaces whose edges are shadows, one ink action per screen, tabular
// numbers, 20px pills (chips are facts, badges are signals), a 40px toolbar.

/** The page toolbar: 40px, the sidebar brand row's height, so their rules
 *  run as one line. Title in 14px / 600 with its count beside it, actions
 *  right (DESIGN.md → "The toolbar has a grammar"). `back` names the list a
 *  record page returns to. */
export function Toolbar({
  title,
  count,
  back,
  action,
}: {
  title: ReactNode;
  count?: ReactNode;
  back?: { label: string; to: string };
  action?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 flex h-10 shrink-0 items-center justify-between gap-3 border-b border-border bg-background px-4">
      <div className="flex min-w-0 items-center gap-1.5">
        {back && (
          <>
            <a
              href={back.to}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                navigate(back.to);
              }}
              className="-ml-1.5 inline-flex h-7 items-center gap-1.5 rounded-sm px-1.5 text-sm text-muted hover:bg-sunken hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ArrowLeft className="size-4" />
              {back.label}
            </a>
            <ChevronRight className="size-3.5 shrink-0 text-faint" aria-hidden />
          </>
        )}
        <h1 className="truncate text-sm font-semibold text-foreground">{title}</h1>
        {count != null && (
          <span className="tnum shrink-0 text-[0.8125rem] text-muted">{count}</span>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-1.5">{action}</div>}
    </header>
  );
}

/** A white card: an inset ring for its edge, never a painted border. */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-md bg-surface shadow-edge ${className}`}>{children}</section>;
}

/** A card's title row: sentence case at 17px, its count beside it, and a
 *  chevron when the card drills into a full page. */
export function CardTitle({
  children,
  count,
  to,
}: {
  children: ReactNode;
  count?: ReactNode;
  to?: string;
}) {
  const body = (
    <>
      <h2 className="text-[1.0625rem] leading-snug font-semibold text-foreground">{children}</h2>
      {count != null && <span className="tnum text-[0.8125rem] text-muted">{count}</span>}
      {to && (
        <ChevronRight className="size-4 text-faint transition-colors group-hover:text-foreground" />
      )}
    </>
  );
  return to ? (
    <a
      href={to}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
      className="group flex w-fit items-center gap-1.5 rounded-sm px-5 pt-4 pb-2 focus-visible:outline-2 focus-visible:outline-ring"
    >
      {body}
    </a>
  ) : (
    <div className="flex items-center gap-1.5 px-5 pt-4 pb-2">{body}</div>
  );
}

type Tone = "success" | "warning" | "danger" | "info";
const TONE: Record<Tone, string> = {
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  danger: "bg-danger-tint text-danger",
  info: "bg-info-tint text-info",
};

/** A signal: tinted fill, same-hue text at medium weight, no border. */
export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-[0.8125rem] leading-5 font-medium whitespace-nowrap ${TONE[tone]}`}
    >
      {children}
    </span>
  );
}

/** A fact: a grey pill, no border. */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-cat-neutral-tint px-2 text-[0.8125rem] leading-5 whitespace-nowrap text-cat-neutral-text">
      {children}
    </span>
  );
}

/** A compact stat tile: value first, label under it, a quiet icon top-right.
 *  Tinted only when the number is itself a status (DESIGN.md → Stat tiles). */
export function StatTile({
  value,
  label,
  meta,
  icon: Icon,
  tone,
}: {
  value: ReactNode;
  label: ReactNode;
  meta?: ReactNode;
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <div className={`relative rounded-md px-3 py-2.5 ${tone ? TONE[tone] : "bg-surface text-foreground shadow-edge"}`}>
      <Icon className="absolute top-2.5 right-2.5 size-3.5 opacity-50" aria-hidden />
      <div className="tnum text-xl leading-tight font-semibold">{value}</div>
      <div className="mt-0.5 text-[0.8125rem] opacity-80">{label}</div>
      <div className="tnum h-5 text-[0.8125rem] opacity-80">{meta}</div>
    </div>
  );
}

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-primary text-primary-foreground shadow-solid hover:bg-primary-hover",
  secondary: "bg-surface text-foreground shadow-raised hover:bg-sunken",
  ghost: "text-muted hover:bg-sunken hover:text-foreground",
  danger: "bg-danger-tint text-danger hover:bg-danger-tint/70",
};

/** 28px, one 8px radius; exactly one primary per screen. */
export function Button({
  variant = "secondary",
  className = "",
  children,
  ...rest
}: {
  variant?: BtnVariant;
  children: ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex h-7 items-center justify-center gap-1.5 rounded-sm px-2.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 [&>svg]:size-4 ${BTN[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/** An empty state: what is missing and the way forward, never a bare "No data". */
export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <div className="space-y-1">
        <h2 className="text-[0.9375rem] font-semibold text-foreground">{title}</h2>
        {children && <p className="mx-auto max-w-sm text-sm text-muted">{children}</p>}
      </div>
      {action}
    </div>
  );
}

// ── Tables: a primary table runs on the white pane, full width, its header
//    row and row rules the only structure (DESIGN.md → Table pages). Rows and
//    the header are 32px, text 13px, numbers right-aligned in tabular figures.

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[0.8125rem] whitespace-nowrap">{children}</table>
    </div>
  );
}

export function Th({ children, num }: { children?: ReactNode; num?: boolean }) {
  return (
    <th
      className={`h-8 border-b border-rule px-3 font-medium text-muted first:pl-4 last:pr-4 ${num ? "text-right" : "text-left"}`}
    >
      {children}
    </th>
  );
}

export function Tr({ children, to }: { children: ReactNode; to?: string }) {
  return (
    <tr
      className={`border-b border-rule ${to ? "cursor-pointer hover:bg-sunken" : ""}`}
      onClick={to ? () => navigate(to) : undefined}
    >
      {children}
    </tr>
  );
}

export function Td({
  children,
  num,
  muted,
  className = "",
}: {
  children?: ReactNode;
  num?: boolean;
  muted?: boolean;
  className?: string;
}) {
  return (
    <td
      className={`h-8 px-3 first:pl-4 last:pr-4 [[data-agent]_&]:h-11 ${num ? "tnum text-right" : ""} ${muted ? "text-muted" : "text-foreground"} ${className}`}
    >
      {children}
    </td>
  );
}

/** A footnote under a table: what the numbers mean, in the page padding. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="px-4 py-3 text-[0.8125rem] text-muted">{children}</p>;
}

/** Loading is the shape of the answer: a header row and a few rows. */
export function TableSkeleton({ columns = 5, rows = 6 }: { columns?: number; rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows + 1 }, (_, r) => (
        <div key={r} className="flex h-8 items-center gap-8 border-b border-rule px-4">
          {Array.from({ length: columns }, (_, c) => (
            <span
              key={c}
              className="h-2.5 animate-pulse rounded-full bg-sunken"
              style={{ width: r === 0 ? 56 : 120 - ((r * 17 + c * 29) % 60) }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
