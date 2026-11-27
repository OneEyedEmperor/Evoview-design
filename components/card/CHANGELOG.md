# card changelog


## 2.6.0

Additive. Requires nothing new. Config changes: none (new optional item fields; types in package `types.ts`).

- `CardIndexItem.current?: boolean`: the tag is lit in the accent signal (TextFill), the card carries `aria-current="step"`. Give the current card a tag so its state is not colour alone.
- `CardIndexItem.status?: string`: spoken state appended to the card's accessible name ("active", "locked", "4 steps").
- `CardIndexItem.number?: number`: the orb's number when it is not the position.
- Showcase: the index scene gains a "Current page" setting.

## 2.5.0

- New composition `CardIndex` (additive): an index of peer destinations
  (services, collections, a site's pages), every card a link. Extracted
  from the Evoview Library index cards. Graded 16:10 cover under a dark
  blurred veil with the client's emblem (`mark`, optional), caption on a
  tonal tile (tag readout, title, one line), order as a bare-number orb
  set into the seam; hover / keyboard focus lifts the veil and runs the
  accent through the seam and round the orb (`IndexSeam`, liquid
  `OrbFill`). Phones: row tiles, thumbnail beside caption. Files
  `CardIndex.tsx`, `IndexSeam.tsx`, `card-index.css`.
- API (additive): `CardIndex`, `buildCardIndexConfig`, `CARD_INDEX_COLUMNS`
  (`2` · `3`), types `CardIndexColumns`, `CardIndexConfig`, `CardIndexCopy`,
  `CardIndexDefinition`, `CardIndexItem`, `CardIndexMedia`.
- Config (client-owned, additive): `card.config.tsx` gains
  `buildCardIndexConfig(locale)` (reference: Atelier Sorel's six pages);
  `card.theme.css` gains an `.ev-card-index` token block. Existing clients
  keep their files: copy both blocks from the template diff only when
  adopting `CardIndex`. Existing compositions unchanged.
- **Requires foundation `>=1.16.0 <2`** (was `>=1.8.0`): `CardIndex` gives
  the media gate the cover's `srcSet` / `sizes`. `sync.sh` upgrades
  foundation with the package; controls unchanged.
- Showcase: `/layouts/card` gains the "Sommaire / Index" scene (light;
  desk: columns, order orbs; the dummy client's eye as the mark).

## 2.4.0

- API (additive): `CardTrackItem.href?` / `external?`, for `CardTrack` and
  `CardDeck` cards (as `CardSequenceClip`). With `href` the card's open
  target is `<a href>` (in server HTML): a plain click runs `onOpen` via
  foundation `followRouteLink`; modified / middle / new-tab clicks stay
  native; without `onOpen` the link navigates; `external` → new tab,
  `rel="noopener noreferrer"`, `copy.newTab` appended to the name, never
  intercepted by `onOpen`. Kept from the button: name `copy.open(title)`,
  roving tab stop, tap slop (a swipe `preventDefault`s the click),
  affordances; `draggable={false}`. A track whose every card has an `href`
  no longer makes its region a tab stop without `onOpen`. Launchers into
  crawlable views should pass `href` (`docs/CRAWLABLE-MODALS.md` §7.1).
- Without `href`: unchanged (server HTML byte-identical to 2.3.0).
- `MediaCard`: new optional `linkRef` (the anchor); `buttonRef` unchanged.
- Config (optional, additive): `CardTrackCopy.newTab?` (also `CardDeckCopy`);
  the reference `card.config.tsx` sets "(nouvel onglet)" / "(new tab)".
  Clients: nothing to change; add `newTab` to your copy before using
  `external` cards.
- Requires: unchanged (`followRouteLink` is in foundation since 1.6.0;
  floor stays `>=1.8.0`).
- Showcase: the portfolio track and the deck cards carry fictional `#id`
  hrefs (a plain click still opens in place); the services track stays on
  the button path. Nothing visible changes.

## 2.3.0

- Sync (`docs/SYNC.md`): `evoview.json` (`requires` foundation `>=1.8.0 <2`,
  controls `>=1.1.0 <2`); `install.sh` wraps `sync.sh` (clean plans only;
  local edits merged and recorded as patches, files removed upstream deleted).
- Config changes: new client-owned `src/card.theme.css` (track / deck /
  sequence accent tokens, `--card-track-portrait-ratio`), imported by
  `index.ts` after the card sheets; created by the next sync, never
  overwritten. Existing config untouched; built CSS unchanged.
- Docs: ownership sections (RULES §13).
- API (additive): exported variation arrays `CARD_TRACK_VARIANTS`,
  `CARD_DECK_ROWS` (new type `CardDeckRows`), `CARD_SEQUENCE_LAYOUTS`;
  existing types now derive from them (unchanged). No config change.

## 2.2.0 — showcase follow-up (no package change, no version bump)

- Showcase only (`/layouts/card`, not installed): the deck and sequence
  desks drop their sentence (hint, per-option lines, the "Ouvert : …"
  acknowledgement and the reserved cell); the cards stay openable and a
  click keeps the page. Every scene caption carries the dummy client's eye
  at the rail's right edge. No package, config or API change.

## 2.2.0

- **Portrait cards are 2:3** (were 9:10 desktop, 7:10 phone), the ratio of
  the portrait footage and its first-frame posters: the whole frame shows.
  Widths are unchanged (the old `46vh` width cap is now `69vh` of height ×
  ratio); at 1440×900 the card is 414 × 621 (was 414 × 460). The height
  yields to what pins with the cards (heading, rail; measured as
  `--ctr-chrome`), so the stage stays centred with ≥ 5em above and below
  with a client heading too. It never drops below the old 9:10; past that
  the track falls back to snap, as before. Ribbon cards, deck and sequence
  unchanged.
- **Config: new optional host token `--card-track-portrait-ratio`**
  (width / height, default `2 / 3`): set it to the client footage's ratio.
  Clients: nothing to change; portrait tracks get taller on upgrade. Check
  the client's heading + cards at 1440, 1366×650 and 1024.

## 2.1.0

- Showcase only (`/layouts/card`, not installed): title captions in the
  page's voice (were `CARDTRACK · …` readouts); the deck's desk leaves the
  deck's heading slot for the shared scene desk on the caption's rail; the
  sequence scene takes the chosen tone as a whole (caption and desk follow
  the section). The ribbon track is shown with `showIndex: false` (no
  `01 / 04` counter). No package, config or API change.
- Showcase only: the sequence scene opens on Papier (was Nuit). That gives a
  hard cut under the deck and a clean end on the library footer, and the
  receded cards read as dark screens on white. Scene order unchanged.
  No package, config or API change.
- **No counting readouts anywhere (RULES §1).** `MediaCard` no longer
  renders the portrait `01 / 05` readout and `CardTrack` no longer renders
  the `01 / 04` index at the hairline's end; both `showIndex` options are
  **deprecated and ignored** (kept in the types so existing configs
  compile). Config: `tracks.services.showIndex: true` removed from the
  reference. Clients: nothing to change; delete `showIndex` from your
  config when convenient.
- **CardTrack pinned stage sized to its content.** In scrub mode the stage
  is no longer `100vh` with its content at the top (it left ~300px of empty
  chapter under the rail at 1440 / 1024): it keeps its content height and
  chapter rhythm and pins with the content centred in the viewport (sticky
  `top`, never closer than 5em to the top). The cut to the next chapter is
  the stage's bottom rhythm. **API: default `length` is now the stage's
  height + n × 35vh** (was `100vh + n × 35vh`): the scrub distance is
  unchanged, the page is shorter by the spare viewport. A client `length`
  still sets the wrapper height; scrub progress, keyboard targets and resize
  follow the pin offset.
- **First-frame posters.** Every card with a loop takes the loop's first
  frame as its poster, at the loop's size and ratio, so a card never jumps
  when its loop starts; a paused `MediaCard` loop rewinds to that frame (it
  used to resume mid-loop on portrait cards). **Media renamed (showcase
  placeholders):** `pf-maison|pf-pavillon|pf-cafe.webp` →
  `pf-*-540.webp` (540×810), `svc-interior|svc-furniture.webp` →
  `svc-*-960.webp` (960×640); the old files are removed. Config: a `LOOP`
  table pairs each loop with its poster; the deck, track and sequence use
  it. Poster weight for the five loops 305 → 191 KB.
- **Heading levels.** New `cardHeadingLevel` (2 | 3 | 4, default 3) on
  `CardTrack` and `CardDeck`, `headingLevel` on `MediaCard`: the card title
  level. `CardSequence` fact tiles take the level under `headingLevel`
  (h4 under an h3 title). New exported type `CardHeadingLevel`.
- **Performance.** The deck's pointed-card bloom and the sequence's focus
  edge and bloom are layers that fade (opacity only) and carry their blur
  only while they show, instead of animated `box-shadow`s (sequence: −22 %
  paints over three advances, same frames). The track's portrait bloom
  stays a `box-shadow` transition: as a layer it cut paints 25 % but cost
  ~6 % of frames on the scrub. `MediaCard` media and ribbon clip
  themselves (the frame no longer has `overflow: hidden`). The scrub reads
  its geometry on mount and resize (track, stage, page body), never per
  frame, and skips unchanged writes. Deck switch: the new hand mounts in
  the task that ends the flip-out (`flushSync`), removing a two-frame
  still at the swap; deck switch p95 frame 29–42 → 18–19 ms, frames over
  25 ms 15–43 → 1–2 at 4× CPU. `CardTrack` reveal and lazy load use foundation
  `useInViewPause` (were local observers); the sequence dwell line uses
  foundation `sequenceFillStyle` (was a local remounting copy).
- **CardSequence on light and paper:** the receded veil is .64 (was .79,
  the pictures went black on white), every well sits on a soft neutral
  ground shadow, the focus bloom is a softer accent halo; dark unchanged.
- Code: strip dots shared (`.ctc-dot`, was `.ctr-dot` / `.cdk-dot`), the
  centred-card search shared (`src/strip.ts`), `--ctc-grade` declared once
  on `.ctc`; card accent tokens resolve the deck's tokens too. Showcase:
  the deck's opening selection shows deck-only pictures (category items
  reordered), the sequence title is an h3 under the scene caption.

## 2.0.0

- **Breaking (install path):** package renamed `card-track` → `card`.
  Installs into `src/components/card/`, config file `card.config.tsx`
  (was `card-track.config.tsx`), version marker `.card-version`, skill
  `evoview-card`, showcase `/layouts/card`. Upgrade: move the client's
  `card-track.config.tsx` to `src/components/card/card.config.tsx`, re-run
  `install.sh`, delete `src/components/card-track/`, update imports to
  `@/components/card`.
- **CardDeck** (new, from the Tchin Tchin home menu deck): a category
  switch (`SegmentedControl`) over a dealt hand of `MediaCard`s, 3 or 6.
  Desktop ≥ 1024: the founder-approved deck deal (centre column first, side
  cards from under the opposite row's centre card) and the tab switch
  (undeal → top-centre flip → swap edge-on → flip in + re-deal), source
  timings, interruptible from the current frame. Below 1024: snap strip,
  staggered rise, dots. Optional `more` link to the full catalogue.
  Files `src/CardDeck.tsx`, `src/card-deck.css`. Config: new
  `buildCardDeckConfig(locale)` → `{ locale, copy, deck }` (types
  `CardDeckConfig`, `CardDeckDefinition`, `CardDeckCategory`,
  `CardDeckCopy` = `CardTrackCopy` + `showing`); `buildCardTrackConfig` and
  its keys unchanged. Clients upgrading keep their config: add a
  `buildCardDeckConfig` export to it before mounting `CardDeck`. Media:
  `public/library/card/deck/*.webp` (showcase placeholders).
- **CardSequence** (new, from the Tchin Tchin karaoke clip board + "Vivez
  l'Expérience" gallery): video cards under a timed focus (2,000 ms dwell,
  one loop plays, the others recede), mouse / keyboard hold with neighbour
  handoff and remaining-dwell resume, tune-in by foundation
  `ChannelSwitch`, dwell line, `OrbFill` arrow orb, pointer tilt,
  decorative watermark. Layouts `gallery` (one row) and `board` (clips +
  fact tiles + price row with `PrimaryPlate`). Files
  `src/CardSequence.tsx`, `src/card-sequence.css`. Config: new
  `buildCardSequenceConfig(locale)` → `{ locale, copy, sequences }` (types
  `CardSequenceConfig`, `CardSequenceDefinition`, `CardSequenceClip`,
  `CardSequenceFact`, `CardSequenceOffer`, `CardSequenceCopy`,
  `CardSequenceLayout`); `buildCardTrackConfig` / `buildCardDeckConfig`
  unchanged. Clients upgrading keep their config: add a
  `buildCardSequenceConfig` export before mounting `CardSequence`.
- **MediaCard API:** new `showIndex?: boolean` (default `true`) omits the
  portrait `01 / 05` readout; the readout row is not rendered when there is
  neither index nor affordance. CardDeck passes `false`. CardTrack unchanged.
- Fix: `MediaCard` used outside a `CardTrack` lost its focus ring (and the
  ribbon tab fill), because its rules read `--card-track-*`, defined only on
  `.ev-card-track`. The card root `.ctc` now maps its own `--ctc-accent`,
  `-ink`, `-signal`, `-deep` from the track tokens with fallbacks to
  foundation's `--ev-accent*`; inside a track it resolves to the same values.
  No config change.

## 1.2.1

- Visual: the progress hairline (+ index) and the phone dots move under the
  card row. Above the cards, directly under a chapter heading or caption, the
  full-width rail read as a heading underline (segmentation) rather than
  progress. No API or config change.

## 1.2.0

- Visual: the pinned scrub scene is centred, but the space above it is
  capped at the chapter's own top rhythm (`standard` / `compact` /
  `cinematic` token, min 5em). A short scene keeps its spare room below
  instead of pushing the cards out of the entry viewport. Tall scenes are
  unchanged. Measured content height is exposed as `--ctr-span` on the stage.
- Fix: in the fit check, a `display:none` stage child (e.g. an
  empty heading hidden by the host) reported top 0, inflated the span and
  kept the track in snap after a resize. Only rendered children count now.
- Showcase: captions moved to the frame's `ShowcaseVariant`
  (`CardTrack · portrait` first on the frame tone, `CardTrack · ribbon` after
  the tone cut); no page-owned heading or spacing. No config change.

## 1.1.0

- Fix: the scrub lerp was per frame, so slow frames left the track trailing
  the scroll (measured 120px behind after a jump under dev-mode jank). It is
  now time-based (.25 per 60 Hz frame).
- Fix: scrub geometry (sticky span = wrapper − stage, track overflow) is read
  live instead of cached at the last resize; the span no longer assumes
  `100vh === innerHeight`.
- Fix: rapid ←/→ during the smooth scroll of a previous press advanced only
  one card; presses now chain from the pending target.
- Fix: the fit check (scrub vs snap) also observes the stage children, so a
  heading that reflows inside the pinned stage (locale, fonts) re-evaluates.
- Fix: affordance wording uses `(pointer: coarse)` for the touch label;
  keyboard-only and pointer-less desktops no longer read `Toucher` / `Tap`.
- Visual: one progress indicator per mechanism — hairline (+ index) on
  desktop scrub and snap, dots only on the phone strip (was hairline + index
  + dots).
- Per-card handlers are stable, so an active change re-renders only the
  cards it touches.
- Config (`card-track.config.tsx`, reference only): the `visits` track and
  its two media are removed; `portfolio` drops `showIndex` (portrait cards
  carry their own index). Client configs are untouched by `install.sh`; no
  API change.

## 1.0.1

- Requires `foundation` 1.1.0 / `controls` 1.1.0: uses foundation's
  `useMediaQuery` instead of a private copy; `index.ts` loads `../foundation`
  and `../controls` before `card-track.css`. No config changes.

## 1.0.0

- First release on `foundation` 1.0.0 and `controls` 1.0.0 (retry action).
- `CardTrack`: desktop scrub (sticky stage, `calc(100vh + n × 35vh)`,
  lerp .25, 2px progress hairline on the wide rail, optional `01 / 04`
  index), phone native snap (82vw, dots 18 / 6), static row when nothing
  overflows, snap fallback when the stage does not fit the viewport height.
  Keyboard ←/→/Home/End, roving tab stop, live status.
- `MediaCard`: `ribbon` (light / dark ribbon, equal heights via subgrid,
  optional square tab) and `portrait` (.90 / .70, scrim, index → title →
  meta, title wipe and accent bloom on the current card). Glass affordance
  label (pointer / touch), graded media at rest, media gate with
  loading / failed + retry, videos gated by the pause model.
- Config: `card-track.config.tsx` — `buildCardTrackConfig(locale)` →
  `{ locale, copy, tracks }`.
