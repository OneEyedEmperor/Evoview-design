import type { MouseEventHandler, ReactNode } from "react";

/** One string per display line; lines break by meaning, never by width. */
export type Lines = ReactNode | readonly ReactNode[];

export type StoryMedia = {
  /** Fallback file; with `srcSet`, the largest rendition. */
  src: string;
  /** Width-described renditions ("hero-800.webp 800w, hero-1600.webp 1600w"): the image and its media gate fetch the one candidate the layout needs. */
  srcSet?: string;
  /** Overrides the block's default `sizes` (README "Media"); used only with `srcSet`. */
  sizes?: string;
  /** Describe the artefact, not "image of". */
  alt: string;
  /** object-position from 640px up, e.g. "50% 40%". */
  position?: string;
  /** object-position below 640px (the 4:5 / relaxed phone crops). Defaults to `position`. */
  positionPhone?: string;
  /** "contain" for UI captures and packshots that must not be cropped. */
  fit?: "cover" | "contain";
};

export type StoryIntroProps = {
  /** The story title (one per story). */
  title: Lines;
  lead: ReactNode;
  body?: ReactNode;
  media: StoryMedia;
  /** Inside the media, on a dark scrim: optional readout kicker (place, moment), one caption line, accent status dot. */
  caption?: { kicker?: ReactNode; title: ReactNode };
  /** Copy bottom-aligned against the title (default) or top-aligned. */
  align?: StoryIntroAlign;
  /** The title's element only (never the voice or size). 1 = the page's title; 2 while a modal view's h1 is open (docs/CRAWLABLE-MODALS.md §4). Default 2. */
  level?: 1 | 2;
};

export const STORY_INTRO_ALIGNS = ["end", "start"] as const;
export type StoryIntroAlign = (typeof STORY_INTRO_ALIGNS)[number];
export const INDEXED_ROWS_SURFACES = ["tiles", "rows"] as const;
export type IndexedRowsSurface = (typeof INDEXED_ROWS_SURFACES)[number];
/** Label column of "rows" from 768: short (index 4.25em · label 8.5em · detail) · long (index 5.5em · label 1fr · detail 1.2fr; the heading split stacks below 1280). */
export const INDEXED_ROWS_LABELS = ["short", "long"] as const;
export type IndexedRowsLabels = (typeof INDEXED_ROWS_LABELS)[number];
/** Where the payoff statement and action sit side by side: from 1024 (default) or from 1280 (stacked at 1024–1279, for three results or a long statement). */
export const PAYOFF_BAND_SPLITS = [1024, 1280] as const;
export type PayoffBandSplit = (typeof PAYOFF_BAND_SPLITS)[number];
/** page: site chapter band (96 / 144) · compact: same-tone continuation of the section above (64 / 96) · dossier: inside a portal (64 / 96). */
export const STORY_RHYTHMS = ["page", "compact", "dossier"] as const;
export type StoryRhythm = (typeof STORY_RHYTHMS)[number];
export const PROOF_GRID_HEADING_POSITIONS = ["start", "end"] as const;
export type ProofGridHeadingAt = (typeof PROOF_GRID_HEADING_POSITIONS)[number];

export type IndexedRow = {
  label: ReactNode;
  detail: ReactNode;
  /** A real value instead of the automatic 01, 02… (a time, a day, a dose). */
  index?: ReactNode;
};

export type IndexedRowsProps = {
  /** Optional: omit it when a heading right above already names the rows (a ChapterHeading), and pass that heading's id as `labelledBy`. */
  heading?: Lines;
  /** id of the heading that names a headingless chapter. */
  labelledBy?: string;
  body?: ReactNode;
  /** Under the heading and body: a ChapterTicker, an instrument. */
  support?: ReactNode;
  /** Label column of "rows" from 768. Default "short". */
  labels?: IndexedRowsLabels;
  /** An ordered sequence; separated by space and scale, never by rules. */
  rows: readonly IndexedRow[];
  /** One proof beside the sequence: it takes the larger side (first on phones); the heading
   *  tops it and the rows end on its baseline. Without media the rows sit beside the heading. */
  media?: StoryMedia & { ratio?: number; ratioPhone?: number };
  /** Tonal segmentation of the list (never rules): "tiles" = one surface per item with a
   *  small gap (steps) · "rows" = joined alternating rows in one rounded surface (schedules,
   *  timetables). Default: tiles beside media, rows without. */
  surface?: IndexedRowsSurface;
};

export type ProofItem = {
  media: StoryMedia;
  /** Width / height chosen from the artefact (1.5, 1.33, 1, .8 …). Below 1 the item pairs up on phones. */
  ratio: number;
  /** Phone ratio; defaults to `ratio`. */
  ratioPhone?: number;
  /** Desktop columns out of 12; default alternates 7/5 then 5/7. */
  span?: number;
  /** One sentence-case line under the media: what the image proves. */
  caption?: ReactNode;
};

export type ProofGridProps = {
  heading?: Lines;
  body?: ReactNode;
  /** "start": heading split above the collage · "end": the images lead and the heading
   *  split follows them (show, then explain). Default "start". */
  headingAt?: ProofGridHeadingAt;
  items: readonly ProofItem[];
};

export type PayoffCta = {
  label: ReactNode;
  /** Only when the click does something the label doesn't say (leaves the dossier,
   *  opens another site). Shown under the plate as its description. */
  consequence?: ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: MouseEventHandler<HTMLElement>;
};

export type PayoffResult = { title: ReactNode; detail: ReactNode };

export type PayoffBandProps = {
  /** 2–3 short statement lines. */
  lines: readonly ReactNode[];
  /** 0-based line taking the accent (optional, at most one). */
  accentLine?: number;
  lead?: ReactNode;
  /** Up to three true results (duration, price, capacity); equal columns. */
  results?: readonly PayoffResult[];
  /** Exactly one CTA per story. */
  cta: PayoffCta;
  /** Accent bloom behind the action. Default true. */
  bloom?: boolean;
  /** Statement | action side by side from this width. Default 1024. */
  splitFrom?: PayoffBandSplit;
};

export type StoryChapter =
  | ({ kind: "intro" } & StoryIntroProps)
  | ({ kind: "rows" } & IndexedRowsProps)
  | ({ kind: "proof" } & ProofGridProps)
  | ({ kind: "payoff" } & PayoffBandProps);
