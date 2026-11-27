import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { DisclosureRows, type DisclosureChange, type DisclosureColumns } from "../controls";
import { cn, OrbFill, StepGauge, useHeldSrc, useHydrated } from "../foundation";
import type { DossierMedia, DossierTileMedia } from "./types";
import { isVideo } from "./hooks";

/* Open chapters for a dossier detail: claim → artefact → one interpreting
   sentence. Chapters are unboxed; they separate by spacing and an
   alternating near-black, never by rules. Any block library (e.g.
   story-blocks) may replace the inner pieces; keep DossierChapter as the
   shell. */

/** Provided by the dossier body: registers a chapter for its scroll-driven reveal; returns the unregister. */
export type ChapterReveal = (el: HTMLElement, reveal: () => void) => () => void;
export const ChapterRevealContext = createContext<ChapterReveal | null>(null);

/** Provided by the dossier body: the config's `tileMedia`, so row thumbnails take the board's treatment. */
export const ChapterMediaContext = createContext<DossierTileMedia>("graded");

/** Provided by the dossier body: where the view's h1 is. "header" (the bar's title): chapter titles are h2, chapter
    headings h3. "content" (the entry renders its own h1, `heading: "content"`): chapter headings and payoffs are h2, so
    the outline never skips a level. */
export const ChapterOutlineContext = createContext<"header" | "content">("header");

export const DOSSIER_CHAPTER_VARIANTS = ["intro", "standard", "payoff"] as const;
export type DossierChapterVariant = (typeof DOSSIER_CHAPTER_VARIANTS)[number];

export type DossierChapterProps = {
  /** "a" #0c0c0d, "b" #101011 (alternate them), "paper" light chapter inside the dark shell. */
  tone?: "a" | "b" | "paper";
  /** "intro" opens the story (tighter top, enters with the detail), "payoff" closes it (bloom). */
  variant?: DossierChapterVariant;
  className?: string;
  children: ReactNode;
};

export function DossierChapter({ tone = "a", variant = "standard", className, children }: DossierChapterProps) {
  const ref = useRef<HTMLElement>(null);
  const register = useContext(ChapterRevealContext);
  // The intro enters with the detail itself; outside a dossier body there is no choreography.
  const [revealed, setRevealed] = useState(variant === "intro" || !register);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || revealed || !register) return;
    return register(el, () => setRevealed(true));
  }, [register, revealed]);
  // Hidden while pending only once hydrated: server HTML (crawlers, no script) carries every chapter at rest.
  const pending = useHydrated() && !revealed;
  return (
    <section ref={ref} className={cn("evd-chapter", `evd-chapter--${variant}`, tone === "paper" && "ev-tone-light", className)} data-tone={tone} data-pending={pending || undefined}>
      <div className="evd-rail">{children}</div>
    </section>
  );
}

export type ChapterHeadProps = {
  title: ReactNode;
  lead?: ReactNode;
  body?: ReactNode;
  /** "title" once per story (intro), "heading" per chapter. */
  level?: "title" | "heading";
  /** "h1": the detail's title as the view's h1 (entry `heading: "content"`, with `id` = `ctx.headingId`).
      Default: "title" h2; "heading" h3 under a header h1, h2 when the entry renders its own h1. */
  as?: "h1" | "h2" | "h3";
  id?: string;
  /** In the copy column after lead / body (controls for the chapter's content: group controls of collapsible rows, a filter). */
  side?: ReactNode;
};

/** Title / copy split, .72 / 1.28; copy bottom-aligned. */
export function ChapterHead({ title, lead, body, level = "heading", as, id, side }: ChapterHeadProps) {
  const outline = useContext(ChapterOutlineContext);
  const Tag = as ?? (level === "title" || outline === "content" ? "h2" : "h3");
  return (
    <div className={cn("evd-head", !lead && !body && !side && "evd-head--solo")}>
      <Tag id={id} className={level === "title" ? "ev-t-title" : "ev-t-heading"}>{title}</Tag>
      {(lead || body || side) && (
        <div className="evd-head__copy">
          {lead && <p className="ev-t-lead evd-head__lead">{lead}</p>}
          {body && <p className="ev-t-body evd-head__body">{body}</p>}
          {side && <div className="evd-head__side">{side}</div>}
        </div>
      )}
    </div>
  );
}

export type ChapterFigureProps = {
  media: DossierMedia & { alt: string };
  /** "hero" 16:10 → 4:5 phone, "stage" 4:3, or a number (w / h). */
  ratio?: "hero" | "stage" | number;
  /** `kicker` optional: without text, no kicker element (RULES §1: no small label over a title). */
  caption?: { kicker?: string; title: string };
  className?: string;
};

/** Media well with the caption inside (readout kicker + accent dot + title). */
export function ChapterFigure({ media, ratio = "stage", caption, className }: ChapterFigureProps) {
  const style = { objectPosition: media.position ?? "50% 50%", objectFit: media.fit ?? "cover" } as const;
  const videoSrc = useHeldSrc(media.src);
  return (
    <figure
      className={cn("evd-figure", typeof ratio === "string" && `evd-figure--${ratio}`, className)}
      style={typeof ratio === "number" ? { aspectRatio: String(ratio) } : undefined}
    >
      {isVideo(media) ? (
        <video src={videoSrc} poster={media.poster} muted loop autoPlay playsInline aria-label={media.alt} style={style} />
      ) : (
        <img src={media.src} srcSet={media.srcSet} sizes={media.sizes} alt={media.alt} decoding="async" style={style} />
      )}
      {caption && (
        <figcaption className="evd-figure__caption">
          {caption.kicker?.trim() && <span className="ev-t-readout evd-figure__kicker">{caption.kicker}</span>}
          <span className="evd-figure__title">{caption.title}</span>
          <span className="evd-figure__dot" aria-hidden="true" />
        </figcaption>
      )}
    </figure>
  );
}

/** Side / stage split, .7 / 1.3. The stage (larger side) holds the proof; on phones it comes first. */
export function ChapterSplit({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="evd-split">
      <div className="evd-split__aside">{aside}</div>
      <div className="evd-split__stage">{children}</div>
    </div>
  );
}

export type ChapterRow = {
  label: ReactNode;
  detail: ReactNode;
  index?: string;
  /** Key of the row in a collapsible list's open set. Default: its position ("0", "1"…). */
  id?: string;
  /** Collapsible rows: first line of the body (the gist), before `detail`. */
  lead?: ReactNode;
  /** At the foot of the row body, under the detail (a GhostAction link to the neighbour). */
  action?: ReactNode;
  /** Thumbnail beside the text (a dish, a product): an image (a video shows its poster). Decorative unless `alt` is set;
      lazy, outside the media gate (list the first rows' media in `entry.sources` when the rows open the entry). */
  media?: DossierMedia;
  /** Small marks after the label (dietary icons, a short tag): nodes carrying their own accessible name. */
  marks?: ReactNode;
};

export type ChapterRowsProps = {
  rows: ChapterRow[];
  /** The rows are a sequence: each carries its order (`marker`). An authored `row.index` (a code, a time) stays text. */
  numbered?: boolean;
  /** How `numbered` shows the order: "gauge" (default, the step gauge: RULES §1 stacked-list norm) · "orb" (a bare number in an orb, the accent rising as liquid on hover). */
  marker?: ChapterRowsMarker;
  /** Width under a ChapterHead from 1024: "copy" (default, the heading's copy column) · "full" (the whole rail: long rows that are the chapter). */
  span?: ChapterRowsSpan;
  /** Tonal surfaces (RULES §3): "rows" one panel, rows alternating a step (info sheets, programmes); "tiles" one surface per item (peers). */
  surface?: ChapterRowsSurface;
  /**
   * Rows open and close (controls `DisclosureRows`): the label is the head
   * (index in the signal, toggle orb), `lead` + `detail` the body. Multi-open;
   * `open` / `defaultOpen` / `onOpenChange` drive the open set, so group
   * controls (expand all, collapse all, isolate one) live in the host,
   * typically with controls `useDisclosure`. Row media and marks are not shown.
   */
  collapsible?: boolean;
  /** Collapsible: controlled open set (row ids). */
  open?: string[];
  /** Collapsible: uncontrolled initial open set. */
  defaultOpen?: string[];
  /** Collapsible: every change, the next open set and what produced it. */
  onOpenChange?: (open: string[], change: DisclosureChange) => void;
  /** Columns from 1024 (one below), for peers side by side; static rows stack label over detail in each tile and share one height. Default 1. */
  columns?: DisclosureColumns;
  /** Collapsible: accessible name of the group. */
  label?: string;
  className?: string;
};

export const CHAPTER_ROWS_SURFACES = ["rows", "tiles"] as const;
export type ChapterRowsSurface = (typeof CHAPTER_ROWS_SURFACES)[number];
export const CHAPTER_ROWS_MARKERS = ["gauge", "orb"] as const;
export type ChapterRowsMarker = (typeof CHAPTER_ROWS_MARKERS)[number];
export const CHAPTER_ROWS_SPANS = ["copy", "full"] as const;
export type ChapterRowsSpan = (typeof CHAPTER_ROWS_SPANS)[number];

/* The order at the head of a row: an authored index stays text; otherwise the step gauge or a bare-number orb. */
function RowMarker({ row, i, total, marker }: { row: ChapterRow; i: number; total: number; marker: ChapterRowsMarker }) {
  if (row.index !== undefined) return <span className="ev-t-readout evd-rows__index">{row.index}</span>;
  if (marker === "orb")
    return (
      <span className="evd-rows__orb" aria-hidden="true">
        <OrbFill hoverWithin=".evd-rows__row" withFocus={false}>{i + 1}</OrbFill>
      </span>
    );
  return <StepGauge current={i + 1} total={total} className="evd-rows__gauge" />;
}

/** Default `sizes` of a row thumbnail: its column width (5.5em phones, 7em from 768) at the 16px root. */
const ROW_MEDIA_SIZES = "(min-width: 768px) 112px, 88px";

function RowMedia({ media }: { media: DossierMedia }) {
  const src = isVideo(media) ? media.poster : media.src;
  if (!src) return null;
  return (
    <span className="evd-rows__media">
      <img
        src={src}
        srcSet={isVideo(media) ? undefined : media.srcSet}
        sizes={isVideo(media) || !media.srcSet ? undefined : (media.sizes ?? ROW_MEDIA_SIZES)}
        alt={media.alt ?? ""}
        loading="lazy"
        decoding="async"
        style={{ objectPosition: media.position ?? "50% 50%", objectFit: media.fit ?? "cover" }}
      />
    </span>
  );
}

/** A text list on tonal surfaces: label · detail, no rules. Rows may carry a thumbnail (`media`) and marks. */
export function ChapterRows({ rows, numbered = false, marker = "gauge", span = "copy", surface = "rows", collapsible = false, open, defaultOpen, onOpenChange, columns, label, className }: ChapterRowsProps) {
  const tileMedia = useContext(ChapterMediaContext);
  const outline = useContext(ChapterOutlineContext);
  if (collapsible)
    return (
      <DisclosureRows
        className={cn("evd-disclosure", span === "full" && "evd-disclosure--full", className)}
        items={rows.map((row, i) => ({
          id: row.id,
          // Disclosure items are not an <ol>: the gauge speaks the position.
          index: row.index ?? (numbered ? <StepGauge current={i + 1} total={rows.length} srLabel={`${i + 1} / ${rows.length}`} className="evd-rows__gauge" /> : undefined),
          label: row.label,
          lead: row.lead,
          detail: row.action ? (
            <>
              {row.detail}
              <span className="evd-rows__action">{row.action}</span>
            </>
          ) : (
            row.detail
          ),
        }))}
        surface={surface}
        columns={columns}
        level={outline === "content" ? 3 : 4}
        label={label}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      />
    );
  const withMedia = rows.some((row) => row.media);
  return (
    <ol
      className={cn("evd-rows", numbered && "evd-rows--numbered", className)}
      data-surface={surface}
      data-media={withMedia ? tileMedia : undefined}
      data-span={span === "full" ? "full" : undefined}
      data-columns={columns === 2 ? "2" : undefined}
      data-marker={numbered ? marker : undefined}
    >
      {rows.map((row, i) => (
        <li key={i} className="evd-rows__row" data-has-media={row.media ? "" : undefined}>
          {row.media && <RowMedia media={row.media} />}
          {numbered && <RowMarker row={row} i={i} total={rows.length} marker={marker} />}
          <span className="ev-t-label evd-rows__label">
            {row.label}
            {row.marks && <span className="evd-rows__marks">{row.marks}</span>}
          </span>
          <span className="evd-rows__detail">{row.detail}</span>
          {row.action && <span className="evd-rows__action">{row.action}</span>}
        </li>
      ))}
    </ol>
  );
}

/** Paper specimen inside the dark shell: a demonstration of a client artefact (menu, card, plan). The note says it is an example.
    `flush`: the children are edge-to-edge bands (no padding, no gap), the note a padded band closing the card, as with rows. */
export function ChapterSpecimen({ note, flush = false, children }: { note?: string; flush?: boolean; children: ReactNode }) {
  return (
    <div className={cn("ev-tone-paper evd-specimen", flush && "evd-specimen--flush")}>
      {children}
      {note && <p className="ev-t-compact evd-specimen__note">{note}</p>}
    </div>
  );
}

export type ChapterPayoffProps = {
  /** Two short lines, period-terminated. */
  lines: string[];
  /** Index of the line taking the accent (signal). */
  accentLine?: number;
  lead?: ReactNode;
  results?: { value: string; label: string }[];
  /** The one exit CTA of the story (client action), e.g. a PrimaryPlate. */
  action?: ReactNode;
  /** Consequence readout under the CTA ("Quitte le dossier"). */
  consequence?: string;
};

/** Closing band: statement 1.2 | .8 action, results row below. */
export function ChapterPayoff({ lines, accentLine, lead, results, action, consequence }: ChapterPayoffProps) {
  const H = useContext(ChapterOutlineContext) === "content" ? "h2" : "h3";
  return (
    <div className="evd-payoff">
      <div className="evd-payoff__statement">
        <H className="ev-t-display">
          {lines.map((line, i) => (
            <span key={i} className={cn("evd-payoff__line", i === accentLine && "evd-payoff__line--accent")}>
              {line}
            </span>
          ))}
        </H>
        {lead && <p className="ev-t-lead evd-payoff__lead">{lead}</p>}
        {results && results.length > 0 && (
          <dl className="evd-payoff__results">
            {results.map((r, i) => (
              <div key={i}>
                <dt className="ev-t-compact">{r.label}</dt>
                <dd className="evd-payoff__value">{r.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {action && (
        <div className="evd-payoff__action">
          {action}
          {consequence && <span className="ev-t-readout evd-payoff__consequence">{consequence}</span>}
        </div>
      )}
    </div>
  );
}
