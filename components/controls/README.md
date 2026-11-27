# controls — the Evoview control language

Actions, choices, fields and progress as neutral React pieces, driven by the
client's accent. The same anatomy as `components/reservation` (option rows,
chips with numbered orbs, white plate with arrow orb, underline fields,
segmented progress), generalised so every package and client page speaks one
control language. Depends on `foundation`.

Showcase: `https://evoview-library.said.bet/components/controls` (one
restaurant client: commands over a portal image, choices, a request form, a
timed sequence under the pause model, a booking flow on paper; live accent
palette). `StepMark` and `Badge` are not on the page; see the API table.

## Signature (preserve)

Read `STRATEGY.md`. These make the controls recognisably Evoview; never
restyle them to a client's UI kit. Changing them is a library change
(RULES §13).

- **Two action weights only**: the primary plate (white on dark / ink on
  light, Montserrat 700 14px sentence case, round orb with an arrow, hover
  fills with the accent and the orb inverts and slides 3px, press .985) and
  the text action (Satoshi readout + icon, 44px). One primary per screen.
- **Radius by role**: commands rectangular (`--ev-radius-control`), choosable
  tokens pills, selectable rows the surface radius, tags 8, badges 4, marks
  round. Never a pill around copy.
- **Selection is multi-signal**: accent border + 14 % tint + filled mark with
  a check (index → check) + `aria-checked` / `aria-pressed` / `aria-current`.
  Never colour alone; light accents stay visible through `--controls-signal`.
- **Underline fields**: no boxes, 11px readout label (the label floor,
  RULES §0; was 9px before 1.8.0), 16px value, accent underline on focus,
  error underline + message. Labels, hints and text actions in
  `--ev-fg-65` (≥ 4.5:1 on paper).
- **Segmented progress**: equal cells, the current one charges in the
  foreground colour, completed ones take the accent, `aria-current="step"`.
  The optional next target (`isNext`, 1.7.0) is a neutral 30 % foreground
  cell, framed at instrument size: a step above pending, below current,
  never the accent (state by fill / frame, legible with any client colour),
  spoken "next".
- **Disclosure rows** (1.7.0): multi-open rows on tonal surfaces (no
  rules, no borders; tiles alternate a step, checkerboard on two columns),
  the head is the button (`aria-expanded` / `aria-controls`, heading level),
  the toggle orb (+ at rest, − lit) fills with the accent as liquid
  (`OrbFill`, pulled a quarter toward the signal with a signal ring so light
  accents read on paper), the open row takes a ≤ 10 % accent wash fading
  left to right, heights pour open in 280 ms on the standard curve. The
  press jelly deforms the orb only, never the row. Bodies stay in the HTML
  (crawlable) and are `hidden="until-found"` once hydrated, so find-in-page
  opens them.
- **Glass belongs to chrome**: close and pager only.
- **Accent roles**: fills, selection and progress (above); signal strokes
  are derived per tone (`--controls-signal`), blooms from
  `--controls-accent-deep`.
- **Press**: plates, ghosts, glass close / pager, chips, segmented options
  and the switch track squash and spring back when pressed (foundation's
  press jelly, RULES §6); rows keep a plain `:active` scale. Hosts must not
  add an `:active` scale or a `scale` transition to these.
- **Attribution**: controls carry no Evoview mark. The approved mark lives in
  each host component's header strip (`EvoviewMark` from `foundation`);
  never put it inside or next to a client CTA built with these controls.

Constraints: one full-motion experience, no reduced-motion branch; every
control has a complete stable state; a progress `clock` comes from
`useSequenceClock` and pauses with the pause model.

## Variations (select)

Mostly the choice of piece (API below) — primary plate vs text action,
chips vs rows, switch vs segmented control, progress `fill` vs `clock`,
`captions` mode — and the size props (`PrimaryPlate` md 54 / lg 64,
`OptionChip` md 48 / lg 58, `StepMark` sm / md, `SegmentedProgress` sm /
lg). Exported option sets:

| Option set | `const` | Values |
| --- | --- | --- |
| Progress cell states | `PROGRESS_CELL_STATES` | `done`, `current`, `next` (opt-in via `isNext`), `upcoming` |
| Progress size | `PROGRESS_SIZES` | `sm` 3px · `lg` 6px in the shell · `xl` 12px in the shell (a step map, 1.8.0) |
| Disclosure surface | `DISCLOSURE_SURFACES` | `rows` (one panel, rows alternating a step), `tiles` (one tile per item) |
| Disclosure columns (from 1024) | `DISCLOSURE_COLUMNS` | `1`, `2` |

## Expression (adapt)

Labels (`controls.config.tsx`), accent (host `--primary` fill,
`--primary-foreground` ink on fills; Evoview indigo `#818cf8` is only the
fallback; override per subtree by setting `--primary`), tone, content
(disclosure labels, codes, bodies; the group controls' labels are the
host's).

## Files

| File | Role | Edit per site? |
| --- | --- | --- |
| `src/controls.config.tsx` | Default labels FR / EN (close, previous, next, optional, counters, step statuses). | **yes** (client-owned, like the theme file) |
| `src/Commands.tsx` | `PrimaryPlate`, `GhostAction`, `GlassClose`, `PagerOrb` | no |
| `src/Choices.tsx` | `OptionChip`, `ChipGroup`, `OptionRow`, `OptionRows`, `CheckOrb`, `StepMark`, `Tag`, `Badge` | no |
| `src/Fields.tsx` | `UnderlineField`, `FieldGrid`, `Switch`, `SegmentedControl` | no |
| `src/Progress.tsx` | `SegmentedProgress` | no |
| `src/Disclosure.tsx` | `DisclosureRows`, `useDisclosure` | no |
| `src/copy.tsx` | `ControlsProvider`, `useControlsCopy`, `useStepStatus` | no |
| `src/controls.css` | Token block `.ev-controls`, element classes `evc-*` | no |

`showcase.css` is the library page's sheet; not installed.

## Install

```bash
L=/root/.vibehub/projects/evoview-design-library
$L/sync.sh plan /root/.vibehub/projects/<client> controls   # read-only: files, deps, compat, changelog
$L/sync.sh apply /root/.vibehub/projects/<client> controls  # then resolve conflicts, fill patch reasons
$L/sync.sh verify /root/.vibehub/projects/<client>
```

Writes `src/` to `<client>/src/components/controls/`, plus `foundation` when
absent or too old; `controls.config.tsx` and `controls.theme.css` (tokens)
are client-owned, never overwritten. `install.sh <client>` applies clean
plans only. Contract: `docs/SYNC.md`.

```tsx
import { PrimaryPlate, ChipGroup, ControlsProvider, buildControlsConfig } from "@/components/controls";
<ControlsProvider config={buildControlsConfig(locale)}>…</ControlsProvider> // optional; default locale in the config
<section className="ev-tone-dark">…</section>                                // tone: dark (default) | light | paper
```

Other library packages import `../controls` (and add the
`components/<name>/controls -> ../controls/src` symlink, like `foundation`).

## API

Every control root carries `ev-controls`; pass `className` to extend.

| Export | Props (beyond the native element's) |
| --- | --- |
| `PrimaryPlate` | `children` (a long label wraps inside the plate, never cut, 1.8.0), `icon?` (arrow), `size?: "md" 54 \| "lg" 64`, `block?: boolean \| "phone"` ("phone": full width below 768 only), `busy?` (spinner, aria-busy, locale `busy` label in the accessible name, clicks ignored), `href?` → `<a>`, `ref` (button / anchor) |
| `GhostAction` | `children`, `icon?`, `iconPosition?: "start" \| "end"`, `href?` → `<a>`, `ref` |
| `GlassClose` | `label?` (locale "Fermer"), `showLabel?` (`× FERMER`), `ref: Ref<HTMLButtonElement>` (initial modal focus) |
| `PagerOrb` | `direction: "prev" \| "next"`, `label?` (name the target), `href?` → `<a>` (a modal view's URL; `onClick={(e) => followRouteLink(e, go)}`; no target → no `href`, `disabled`), `ref` |
| `OptionChip` | `selected?`, `index?` (number padded; omitted = empty ring), `size?: "md" 48 \| "lg" 58`, `ref`; toggle (`aria-pressed`) unless `role="radio"` |
| `ChipGroup` | `options: ChoiceOption[]`, `label`, `numbered?`, `size?`, single: `value: string \| null`, `onChange(value)`; multi: `multiple`, `value: string[]`, `onChange(values)`, `max?` (counter ticks, extra options locked) |
| `OptionRow` | `selected?`, `index?`, `icon?` (28px, keeps its colours), `label`, `hint?`, `ref` |
| `OptionRows` | as `ChipGroup` (no size) |
| `ChoiceOption` | `{ value, label, index?, hint?, icon?, disabled? }` |
| `CheckOrb` | `checked` |
| `StepMark` | `index`, `state?: "idle" \| "current" \| "done"`, `size?: "sm" 24 \| "md" 34`, `label?` (else decorative) |
| `Tag` | `tone?: "neutral" \| "accent"`, `dot?` (marks a status only: live, draft / sent…; never decoration, RULES §8) |
| `Badge` | `tone?: "accent" \| "neutral"` |
| `UnderlineField` | `label`, `optional?`, `required?` (`*` + spoken), `error?`, `hint?`, `wide?`, `multiline?` (textarea), `ref`, input / textarea attributes |
| `FieldGrid` | one column, two from a 560px-wide container; `wide` fields span |
| `Switch` | `checked`, `onCheckedChange`, `label`, `description?`, `disabled?`, `id?`, `ref` — the whole row is the switch; track and knob take their checked colours as a liquid fill (`OrbFill`) while the knob slides |
| `SegmentedControl` | `options: { value, label }[]`, `value` (`null` = none checked, 1.7.0: a mixed state such as two of four disclosures open; the first option keeps the tab stop), `onChange`, `label`, `block?`. Each option has its own pill: picking one pours the accent (pulled a quarter toward the signal, plus a signal ring, so it reads on paper with near-white / yellow accents) and the checked ink into it, the previous one drains (`OrbFill`, RULES §1). |
| `SegmentedProgress` | `count`, `current` (0-based), `label`, `labels?`, `isComplete?(i)`, `size?: "sm" 3px \| "lg" 6px shell`, `fill?` 0–1 (default 1: current cell full) or `clock?` (from `useSequenceClock`), `onSelect?(i)` + `canSelect?(i)` (buttons, 44px hit), `hrefFor?(i)` (selectable cells with a URL render `<a href>`, plain click → `onSelect`, modified click native; `docs/CRAWLABLE-MODALS.md` §4), `captions?` (hidden < 520px): `true` / `"all"` every label · `"complete"` a caption locks on when its cell completes · `(i, state) => ReactNode \| null` (`null` = empty slot, height kept), `size?: "xl"` (1.8.0, 12px cells: a map), `isDimmed?(i)` (1.8.0: cells a host filter excludes step back to .28 opacity, state unchanged), hit areas 44px tall × the cell's full pitch (never overlapping; 44 × 44 wherever the pitch allows), `isNext?(i)` (1.7.0: the next target, a cell neither current nor complete; spoken with `copy.stepStatus.next`, optional, default "prochaine" / "next") |
| `DisclosureRows` | `items: DisclosureItem[]`, `surface?: "rows" \| "tiles"` (default rows), `columns?: 1 \| 2` (from 1024), `level?: 2–6` (heading around each head, default 3), `label?` (group name), `open?: string[]` (controlled) / `defaultOpen?`, `onOpenChange?(open, { action, id? })` |
| `DisclosureItem` | `{ id?` (default its position) `, index?` (authored code in the readout voice and the signal, never a counter) `, label` (card voice) `, lead?` (Montserrat 500) `, detail?` (paragraphs, a `<ul>`: signal dots) `}` |
| `useDisclosure(ids, { open?, defaultOpen?, onOpenChange? })` | Open-set state for group controls beside the rows: `open` (item order), `isOpen(id)`, `toggle(id)`, `reveal(id)`, `expandAll()`, `collapseAll()`, `isolate(id)` (open one, close the rest), `setOpen(ids, change?)`, `allOpen`, `noneOpen`, `isolated` (the id when exactly one is open). `action`: `toggle` · `expandAll` · `collapseAll` · `isolate` · `reveal` (find-in-page) |
| `rovingKeyDown(e, select(index, item), itemSelector = "[data-evc-item]")` | Roving-tabindex radiogroup keys for a custom group's `onKeyDown`: arrows (wrap) / Home / End move focus over enabled items and select; `index` counts all matched items. |
| `ControlsProvider`, `useControlsCopy`, `buildControlsConfig(locale)` | labels |

Keyboard: single-choice groups and the segmented control are radiogroups
(one tab stop, arrows / Home / End move and select); multi chips, rows,
switches and buttons are native buttons (Tab, Space / Enter). Touch targets
≥ 44px everywhere (progress cells through an invisible hit area). Hover
styles only on `(hover: hover)`. Disclosure heads are native buttons
(Enter / Space toggle); ↑ / ↓ / Home / End move between the heads of one
group.
Give every item an `id` or none (positional defaults "0", "1"… can collide
with explicit ids). Without script the bodies stay in the HTML (crawlable)
but closed rows cannot be opened, as with the modal packages.

Disclosure rows with group controls in the host (expand all, collapse all,
isolate one), controlled from the host's own store or from the hook:

```tsx
const ids = substeps.map((s) => s.id);
const subs = useDisclosure(ids, { defaultOpen: ids });          // or { open: [...store], onOpenChange }
<SegmentedControl
  label="Isolate / Focus"
  value={subs.isolated ?? (subs.allOpen ? "all" : null)}          // null: mixed, nothing checked
  onChange={(v) => (v === "all" ? subs.expandAll() : subs.isolate(v))}
  options={[{ value: "all", label: "All 4" }, ...substeps.map((s) => ({ value: s.id, label: s.code }))]}
/>
<GhostAction onClick={subs.allOpen ? subs.collapseAll : subs.expandAll}>
  {subs.allOpen ? "Collapse all" : "Expand all"}
</GhostAction>
<DisclosureRows
  surface="tiles" columns={2} level={4} label="Substeps"
  open={subs.open} onOpenChange={subs.setOpen}
  items={substeps.map((s) => ({ id: s.id, index: s.code, label: s.title, lead: s.objective,
    detail: <ul>{s.details.map((d) => <li key={d}>{d}</li>)}</ul> }))}
/>
```

The next target on a progress instrument:

```tsx
<SegmentedProgress count={5} current={2} label="Your booking" isNext={(i) => i === 3} />
```

## Verification

1. Showcase at 1440 and 390: no horizontal overflow, nothing below 9px.
2. Palette: default off-white, indigo, yellow — selection on chips, rows,
   switch, segmented, progress, step marks readable on the dark sheet and the
   paper band.
3. Keyboard: Tab order, radiogroup arrows, Space on switch / multi chips,
   max-3 locks the rest and unlocks on deselect, progress jumps.
4. Hover (fine pointer): plate fills with the accent, orb inverts and slides;
   press scales .985; no stuck hover after a tap.
5. Timed instrument: runs on screen, pauses off-screen / hidden tab / hover,
   resumes with the remaining time.
6. Next cell (paper flow): reads between current and pending with the
   default, indigo and yellow accents; spoken "next".
7. Disclosures: a head toggles one row (orb fills as liquid, height pours),
   expand all / collapse all / isolate drive the set, the segmented control
   shows none checked in a mixed state, `aria-expanded` / `aria-controls`
   follow, ↑ / ↓ / Home / End move between heads, closed bodies carry
   `hidden="until-found"` and find-in-page opens them; two columns from
   1024, one below, no overflow at 390.
