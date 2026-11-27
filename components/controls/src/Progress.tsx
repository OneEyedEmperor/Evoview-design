import type { CSSProperties, ReactNode } from "react";
import { cn, followRouteLink, sequenceFillStyle, TextFill, type SequenceClock } from "../foundation";
import { useControlsCopy, useStepStatus } from "./copy";

/** `next`: the next target after the current step, a step more present than `upcoming` (opt-in through `isNext`). */
export const PROGRESS_CELL_STATES = ["done", "current", "next", "upcoming"] as const;
export type ProgressCellState = (typeof PROGRESS_CELL_STATES)[number];
/** sm 3px cells (sheets, headers) · lg 6px cells in an instrument shell · xl 12px cells in the shell (a step map read at a glance). */
export const PROGRESS_SIZES = ["sm", "lg", "xl"] as const;
export type ProgressSize = (typeof PROGRESS_SIZES)[number];

export type SegmentedProgressProps = {
  count: number;
  /** 0-based current segment; `count` (or more) = all complete. */
  current: number;
  /** Accessible name of the instrument ("Progression", the flow name). */
  label: string;
  /** Per-segment names (aria labels, captions). Default "Étape n sur N". */
  labels?: string[];
  /** Complete segments; default: those before `current`. */
  isComplete?: (index: number) => boolean;
  /** The next target(s): a cell that is neither current nor complete takes the `next` state (30 % foreground fill, a fine frame at "lg", spoken "next"). Default: none. */
  isNext?: (index: number) => boolean;
  /** "sm" 3px cells (sheets, headers), "lg" 6px cells in an instrument shell, "xl" 12px cells in the shell (a map). */
  size?: ProgressSize;
  /** Cells stepped back (opacity .28): steps a host filter excludes. Their state and selectability are unchanged. */
  isDimmed?: (index: number) => boolean;
  /** Static 0–1 charge of the current segment (scroll, upload). Default 1 (full) when no `clock`. */
  fill?: number;
  /** Timed charge of the current segment, from `useSequenceClock` (pauses with it). */
  clock?: Pick<SequenceClock, "key" | "duration" | "elapsed" | "running" | "done">;
  /** Makes segments buttons (jump to a step). */
  onSelect?: (index: number) => void;
  /** Which segments can be jumped to; default all except the current one. */
  canSelect?: (index: number) => boolean;
  /** URL of a segment's target (a modal view): selectable segments with one render `<a href>`, a plain click runs `onSelect` (docs/CRAWLABLE-MODALS.md §4). */
  hrefFor?: (index: number) => string | undefined;
  /**
   * Captions above the cells (decorative; hidden < 520px). `true` / "all":
   * every `labels` entry; "complete": a caption locks on when its segment
   * completes; a function returns a cell's caption, `null` = empty slot.
   */
  captions?: boolean | "all" | "complete" | ((index: number, state: ProgressCellState) => ReactNode | null);
  className?: string;
};

/** Equal segments: current charges (foreground), complete = accent; optionally clickable, aria-current="step". */
export function SegmentedProgress({
  count,
  current,
  label,
  labels,
  isComplete,
  isNext,
  isDimmed,
  size = "sm",
  fill,
  clock,
  onSelect,
  canSelect,
  hrefFor,
  captions = false,
  className,
}: SegmentedProgressProps) {
  const copy = useControlsCopy();
  const statusOf = useStepStatus();
  const nameOf = (i: number) => labels?.[i] ?? copy.step(i + 1, count);
  const done = (i: number) => (isComplete ? isComplete(i) : i < current);
  const captionOf = (i: number, state: ProgressCellState): ReactNode | null =>
    typeof captions === "function" ? captions(i, state) : captions === "complete" ? (state === "done" ? nameOf(i) : null) : nameOf(i);

  return (
    <ol
      className={cn("ev-controls evc-progress", size === "xl" ? "evc-progress--lg evc-progress--xl" : `evc-progress--${size}`, onSelect && "evc-progress--interactive", className)}
      aria-label={label}
      style={{ ["--evc-progress-n" as string]: count }}
    >
      {Array.from({ length: count }, (_, i) => {
        const isCurrent = i === current;
        const state: ProgressCellState = isCurrent ? "current" : done(i) ? "done" : isNext?.(i) ? "next" : "upcoming";
        const status = statusOf(state);
        const fillStyle: CSSProperties | undefined = isCurrent
          ? clock
            ? sequenceFillStyle(clock)
            : { transform: `scaleX(${Math.max(0, Math.min(1, fill ?? 1))})` }
          : undefined;
        const caption = captions ? captionOf(i, state) : null;
        const cell = (
          <>
            {captions && (
              <span
                key={caption == null ? "empty" : "on"}
                className="ev-t-readout evc-progress__caption"
                data-lock={captions === "complete" && caption != null ? "" : undefined}
                aria-hidden="true"
              >
                {caption != null && (
                  <TextFill truncate ink={state === "current" ? "var(--ev-fg)" : state === "done" ? "var(--controls-signal)" : state === "next" ? "var(--ev-fg-65)" : undefined}>
                    {caption}
                  </TextFill>
                )}
              </span>
            )}
            <span className="evc-progress__cell" aria-hidden="true">
              <span key={isCurrent && clock ? `${clock.key}` : undefined} className={cn("evc-progress__fill", isCurrent && clock && "evc-progress__fill--clock")} style={fillStyle} />
            </span>
          </>
        );
        const selectable = !!onSelect && (canSelect ? canSelect(i) : !isCurrent);
        const href = selectable ? hrefFor?.(i) : undefined;
        return (
          <li key={i} data-state={state} data-dimmed={isDimmed?.(i) || undefined} aria-current={isCurrent ? "step" : undefined}>
            {onSelect && href !== undefined ? (
              <a className="evc-progress__hit" href={href} aria-label={`${nameOf(i)} · ${status}`} aria-current={isCurrent ? "step" : undefined} onClick={(e) => followRouteLink(e, () => onSelect(i))}>
                {cell}
              </a>
            ) : onSelect ? (
              <button type="button" className="evc-progress__hit" aria-label={`${nameOf(i)} · ${status}`} aria-current={isCurrent ? "step" : undefined} disabled={!selectable} onClick={() => onSelect(i)}>
                {cell}
              </button>
            ) : (
              <>
                <span className="ev-sr">{`${nameOf(i)} · ${status}`}</span>
                {cell}
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}
