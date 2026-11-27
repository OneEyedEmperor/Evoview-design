import { useMemo, useState } from "react";
import { SegmentedControl } from "../../../components/controls/src";
import { ProcessSequence as Board, buildProcessSequenceConfig, processSequenceRoutes, type ProcessSequenceView, type ProcessStepCaptions, type StepState } from "../../../components/process-sequence/src";
import { routeHrefs } from "../../../components/foundation/src";
import releve from "../../../components/process-sequence/examples/releve.webp";
import esquisse from "../../../components/process-sequence/examples/esquisse.webp";
import permis from "../../../components/process-sequence/examples/permis.webp";
import chantier from "../../../components/process-sequence/examples/chantier.webp";
import ShowcasePage, { useShowcaseViewOpen } from "../../library/ShowcasePage";
import { useLibraryLocale } from "../../library/locale";
import { useShowcaseSubpath } from "../../library/routing";
import { DeskSetting, Scene, SceneDesk } from "./scene/Scene";

const MEDIA = {
  survey: { src: releve, alt: "" },
  sketch: { src: esquisse, alt: "" },
  permit: { src: permis, alt: "" },
  site: { src: chantier, alt: "" },
};

const T = {
  fr: {
    timed: {
      name: "Séquence minutée",
      when: "La méthode d'un studio présentée seule : chaque étape s'allume à son tour, s'ouvre en dossier, l'horloge s'arrête hors écran.",
    },
    still: {
      name: "Tableau fixe · avancement réel",
      when: "Quand la page suit un parcours réel (un chantier, une formation) : le site donne l'état de chaque étape, la suivante se distingue, le tableau s'ouvre là où en est le lecteur.",
      reader: "Le client en est à",
      done: "Livré",
      captions: { label: "Durées", options: { instrument: "Instrument", cards: "Cartes" } },
      durations: ["2 semaines", "3 semaines", "8 à 12 semaines", "6 à 9 mois"],
    },
  },
  en: {
    timed: {
      name: "Timed sequence",
      when: "A studio's method on its own: each step lights in turn and opens as a dossier; the clock stops off-screen.",
    },
    still: {
      name: "Still board · real progress",
      when: "When the page follows a real journey (a build, a course): the site gives each step's state, the next one stands out, the board opens where the reader is.",
      reader: "The client is at",
      done: "Handed over",
      captions: { label: "Durations", options: { instrument: "Instrument", cards: "Cards" } },
      durations: ["2 weeks", "3 weeks", "8 to 12 weeks", "6 to 9 months"],
    },
  },
};

/* An architecture studio's method, twice: the timed board with its step
   dossiers (each with its URL, /layouts/process-sequence/<step>/, seeded
   once from the location), then a still board driven by a client's real
   progress. The frame owns the chapter (spacing and environment), so the
   boards mount with chapter={false}. Colour comes only from the frame's
   --primary: a swatch never re-renders a board. */
export default function ProcessSequence() {
  return (
    <ShowcasePage
      entryId="process-sequence"
      title={(l) => (l === "fr" ? <>Séquence de <em>processus</em></> : <>Process <em>sequence</em></>)}
      tone="dark"
      defaultAccent="#c8a46e"
    >
      <Demo />
      <Still />
    </ShowcasePage>
  );
}

function Demo() {
  const { locale } = useLibraryLocale();
  const t = T[locale].timed;
  const { base, path } = useShowcaseSubpath();
  const config = useMemo(() => buildProcessSequenceConfig(locale, { media: MEDIA }), [locale]);
  const hrefFor = useMemo(() => routeHrefs(base, processSequenceRoutes.key), [base]);
  const [view, setView] = useState<ProcessSequenceView | null>(() => (path ? processSequenceRoutes.parse(config, path) : null));
  useShowcaseViewOpen(view !== null);
  return (
    <Scene name={t.name} when={t.when} tone="dark" rhythm="flush">
      <Board config={config} tone="dark" chapter={false} view={view} onNavigate={setView} hrefFor={hrefFor} />
    </Scene>
  );
}

/* The reader's position sets every state: done before, current, the next
   target right after, pending beyond. "Handed over" completes them all. */
function statesAt(at: number, n: number): StepState[] {
  return Array.from({ length: n }, (_, i) => (i < at ? "complete" : i === at ? "active" : i === at + 1 ? "next" : "idle"));
}

function Still() {
  const { locale } = useLibraryLocale();
  const t = T[locale].still;
  const config = useMemo(() => {
    const built = buildProcessSequenceConfig(locale, { media: MEDIA });
    // Each step's caption is its duration: shown on the instrument, or on every card too.
    return { ...built, steps: built.steps.map((s, i) => ({ ...s, caption: T[locale].still.durations[i] ?? s.title })) };
  }, [locale]);
  const n = config.steps.length;
  const [captions, setCaptions] = useState<ProcessStepCaptions>("cards");
  const [at, setAt] = useState(1);
  const states = useMemo(() => statesAt(at, n), [at, n]);
  const options = [...config.steps.map((_, i) => ({ value: String(i), label: String(i + 1) })), { value: String(n), label: t.done }];
  return (
    <Scene
      name={t.name}
      when={t.when}
      tone="dark"
      rhythm="flush"
      desk={
        <SceneDesk>
          <DeskSetting label={t.reader}>
            <SegmentedControl label={t.reader} options={options} value={String(at)} onChange={(v) => setAt(Number(v))} />
          </DeskSetting>
          <DeskSetting label={t.captions.label}>
            <SegmentedControl
              label={t.captions.label}
              options={(["instrument", "cards"] as const).map((value) => ({ value, label: t.captions.options[value] }))}
              value={captions}
              onChange={(v) => setCaptions(v as ProcessStepCaptions)}
            />
          </DeskSetting>
        </SceneDesk>
      }
    >
      {/* The desk stands one heading band above the board (the board brings no padding with chapter={false}). */}
      <div style={{ paddingTop: "var(--lib-lead)" }}>
        <Board id="process-still" config={config} tone="dark" chapter={false} autoplay={false} states={states} captions={captions} dossier={false} />
      </div>
    </Scene>
  );
}
