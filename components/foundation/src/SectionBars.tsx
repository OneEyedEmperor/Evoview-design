import { useRef, type CSSProperties } from "react";
import { useInViewPause } from "./useInViewPause";
import { cn } from "./utils";

export type SectionBarsProps = {
  /** Sections of the page: one bar each. */
  count: number;
  /** 1-based section this title opens (its bar is lit); 0 lights none. */
  current: number;
  /** The row is the separator between the title and its lead: lit in the foreground, not the accent. */
  separator?: boolean;
  /** Spoken position ("Section 2 of 5"); without it the row is decorative. */
  label?: string;
  /** Colour of a state dot (live, current page) centred on the lit bar; it blinks once the bar has drawn in. */
  dot?: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * Section bars (RULES §3): the page's sections as a row of bars under a
 * title, only this section's bar lit. Render it as the title's last child:
 * the title becomes a two-row grid sized by its text, so the row spans
 * exactly the title's width. The lit bar draws in once, the first time the
 * row is on screen with the document visible and no modal over the page.
 */
export function SectionBars({ count, current, separator = false, label, dot, className, style }: SectionBarsProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInViewPause(ref, { threshold: 0.6, once: true }).active;
  // The dot's blink is a loop: it runs only while the row is on screen (pause model).
  const blinking = useInViewPause(ref, { enabled: !!dot }).active;
  return (
    <span
      ref={ref}
      className={cn("ev-bars", className)}
      data-role={separator ? "separator" : undefined}
      data-seen={seen || undefined}
      data-ev-paused={(dot && !blinking) || undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ ["--ev-bars-n" as string]: Math.max(1, count), ...style }}
    >
      {Array.from({ length: Math.max(1, count) }, (_, i) => {
        const on = i + 1 === current;
        return (
          <span key={i} className="ev-bars__bar" data-on={on || undefined}>
            {dot && on && <span className="ev-bars__dot" style={{ ["--ev-bars-dot" as string]: dot }} />}
          </span>
        );
      })}
    </span>
  );
}
