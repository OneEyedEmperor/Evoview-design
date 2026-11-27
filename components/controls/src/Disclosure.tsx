import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { cn, OrbFill, usePressJelly } from "../foundation";

/** "rows": one rounded panel, rows alternating a tonal step · "tiles": one tonal tile per item, a small gap. */
export const DISCLOSURE_SURFACES = ["rows", "tiles"] as const;
export type DisclosureSurface = (typeof DISCLOSURE_SURFACES)[number];

/** Columns from 1024 px (one below). Two columns suit tiles of peers read side by side. */
export const DISCLOSURE_COLUMNS = [1, 2] as const;
export type DisclosureColumns = (typeof DISCLOSURE_COLUMNS)[number];

export type DisclosureItem = {
  /** Stable key of the item in the open set. Default: its position ("0", "1"…). Give every item an id or none (mixed, they can collide). */
  id?: string;
  /** Short authored code before the label ("1.2.1"), in the readout voice and the signal. Not a counter. */
  index?: ReactNode;
  /** The head: card voice. It is the toggle button's name. */
  label: ReactNode;
  /** First line of the body (the objective, the gist): Montserrat 500, near-foreground. */
  lead?: ReactNode;
  /** The body (paragraphs, a `<ul>`), collapsed by height when closed and always in the HTML (crawlable). */
  detail?: ReactNode;
};

export type DisclosureAction = "toggle" | "expandAll" | "collapseAll" | "isolate" | "reveal";
export type DisclosureChange = { action: DisclosureAction; id?: string };

export type DisclosureOptions = {
  /** Controlled open set (ids). */
  open?: string[];
  /** Uncontrolled initial open set. Default none. */
  defaultOpen?: string[];
  /** Every change: the next open set (in item order) and what produced it. */
  onOpenChange?: (open: string[], change: DisclosureChange) => void;
};

export type DisclosureState = {
  /** Open ids, in item order. */
  open: string[];
  isOpen: (id: string) => boolean;
  toggle: (id: string) => void;
  /** Opens one without closing the others (find-in-page, a deep link). */
  reveal: (id: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  /** Opens this one and closes every other. */
  isolate: (id: string) => void;
  /** Replaces the open set. */
  setOpen: (open: string[], change?: DisclosureChange) => void;
  allOpen: boolean;
  noneOpen: boolean;
  /** The id when exactly one item is open, else null. */
  isolated: string | null;
};

/**
 * Open-set state for a group of disclosures, controlled (`open` +
 * `onOpenChange`) or not (`defaultOpen`). Use it to drive group controls
 * (expand all, collapse all, isolate one) beside a `DisclosureRows`, and
 * hand `open` / `setOpen` to the rows.
 */
export function useDisclosure(ids: string[], { open, defaultOpen, onOpenChange }: DisclosureOptions = {}): DisclosureState {
  const [own, setOwn] = useState<string[]>(() => defaultOpen ?? []);
  const controlled = open !== undefined;
  const raw = controlled ? open : own;
  const key = ids.join("\u0000");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const order = useMemo(() => ids, [key]);
  const current = useMemo(() => {
    const set = new Set(raw);
    return order.filter((id) => set.has(id));
  }, [raw, order]);
  // Latest values for the stable callbacks below.
  const live = useRef({ current, order, controlled, onOpenChange });
  live.current = { current, order, controlled, onOpenChange };

  // Uncontrolled changes made in one tick chain on the last requested set, not the render's.
  const latest = useRef(current);
  latest.current = current;

  const setOpen = useCallback((next: string[], change: DisclosureChange = { action: "toggle" }) => {
    const { order, controlled, onOpenChange } = live.current;
    const set = new Set(next);
    const sorted = order.filter((id) => set.has(id));
    if (!controlled) {
      latest.current = sorted;
      setOwn(sorted);
    }
    onOpenChange?.(sorted, change);
  }, []);

  return useMemo(() => {
    const set = new Set(current);
    return {
      open: current,
      isOpen: (id) => set.has(id),
      toggle: (id) => {
        const now = latest.current;
        setOpen(now.includes(id) ? now.filter((x) => x !== id) : [...now, id], { action: "toggle", id });
      },
      reveal: (id) => {
        const now = latest.current;
        if (!now.includes(id)) setOpen([...now, id], { action: "reveal", id });
      },
      expandAll: () => setOpen(order, { action: "expandAll" }),
      collapseAll: () => setOpen([], { action: "collapseAll" }),
      isolate: (id) => setOpen([id], { action: "isolate", id }),
      setOpen,
      allOpen: order.length > 0 && current.length === order.length,
      noneOpen: current.length === 0,
      isolated: current.length === 1 ? current[0] : null,
    };
  }, [current, order, setOpen]);
}

export type DisclosureRowsProps = DisclosureOptions & {
  items: DisclosureItem[];
  /** Default "rows". */
  surface?: DisclosureSurface;
  /** Default 1. */
  columns?: DisclosureColumns;
  /** Heading level wrapping each head (the accordion pattern). Default 3. */
  level?: 2 | 3 | 4 | 5 | 6;
  /** Accessible name of the group. */
  label?: string;
  className?: string;
};

const icon = { viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", "aria-hidden": true, focusable: false } as const;
const Plus = () => (
  <svg {...icon}>
    <path d="M6 1.5v9M1.5 6h9" />
  </svg>
);
const Minus = () => (
  <svg {...icon}>
    <path d="M1.5 6h9" />
  </svg>
);

/**
 * Multi-open disclosure rows on tonal surfaces (RULES §3: no rules between
 * rows). Each head is a button (`aria-expanded`, `aria-controls`) with a
 * toggle orb that fills with the accent as liquid when open (RULES §1);
 * bodies stay in the HTML, collapse by height and, once hydrated, are
 * `hidden="until-found"` so find-in-page opens them.
 */
export function DisclosureRows({ items, surface = "rows", columns = 1, level = 3, label, className, open, defaultOpen, onOpenChange }: DisclosureRowsProps) {
  const ids = items.map((item, i) => item.id ?? String(i));
  const state = useDisclosure(ids, { open, defaultOpen, onOpenChange });
  usePressJelly();
  const listRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const H = `h${level}` as const;

  /* Closed bodies become hidden="until-found" once hydrated (never in server
     HTML): find-in-page reaches them and fires beforematch, which opens
     that one. React only knows boolean `hidden`, so it is set here. */
  const openKey = `${state.open.join("\u0000")}\u0001${ids.join("\u0000")}`;
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !("onbeforematch" in list)) return;
    list.querySelectorAll<HTMLElement>(":scope > .evc-disclosure__item").forEach((item) => {
      const panel = item.querySelector<HTMLElement>(":scope > .evc-disclosure__panel");
      if (!panel) return;
      if (item.dataset.open !== undefined) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "until-found");
    });
  }, [openKey]);
  const reveal = useRef(state.reveal);
  reveal.current = state.reveal;
  useEffect(() => {
    const list = listRef.current;
    if (!list || !("onbeforematch" in list)) return;
    const onMatch = (e: Event) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>(".evc-disclosure__item")?.dataset.id;
      if (id !== undefined) flushSync(() => reveal.current(id));
    };
    list.addEventListener("beforematch", onMatch);
    return () => list.removeEventListener("beforematch", onMatch);
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const heads = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(":scope > .evc-disclosure__item > .evc-disclosure__head > .evc-disclosure__trigger"));
    const at = heads.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? heads.length - 1 : (at + (e.key === "ArrowDown" ? 1 : -1) + heads.length) % heads.length;
    heads[next]?.focus();
  };

  return (
    <div
      ref={listRef}
      className={cn("ev-controls evc-disclosure", className)}
      data-surface={surface}
      data-columns={columns}
      role={label ? "group" : undefined}
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {items.map((item, i) => {
        const id = ids[i];
        const isOpen = state.isOpen(id);
        const headId = `evc-d-${uid}-h${i}`;
        const panelId = `evc-d-${uid}-p${i}`;
        return (
          <div key={id} className="evc-disclosure__item" data-id={id} data-open={isOpen ? "" : undefined}>
            <H className="evc-disclosure__head">
              <button
                type="button"
                id={headId}
                className="evc-disclosure__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                data-ev-jelly=".evc-disclosure__orb"
                onClick={() => state.toggle(id)}
              >
                {item.index != null && <span className="ev-t-readout evc-disclosure__index">{item.index}</span>}
                <span className="evc-disclosure__label">{item.label}</span>
                <span className="evc-disclosure__orb">
                  <OrbFill on={isOpen} lit={<Minus />}>
                    <Plus />
                  </OrbFill>
                </span>
              </button>
            </H>
            <div id={panelId} role="region" aria-labelledby={headId} className="evc-disclosure__panel">
              <div className="evc-disclosure__clip">
                <div className="evc-disclosure__body">
                  {item.lead != null && <p className="evc-disclosure__lead">{item.lead}</p>}
                  {item.detail}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
