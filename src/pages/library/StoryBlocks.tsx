import { useMemo } from "react";
import { IndexedRows, PayoffBand, Story, buildStoryBlocksConfig } from "../../../components/story-blocks/src";
import ShowcasePage, { ShowcaseVariant } from "../../library/ShowcasePage";
import { useLibraryLocale, type Localized } from "../../library/locale";

/* One fictional winery: the full story on a dark page, then the short close
   a light page would use. The frame owns the spacing; the story's chapter
   band (cinematic top) is absorbed under each caption. Colour comes only
   from the frame's --primary: a swatch never re-renders them. */
export default function StoryBlocks() {
  return (
    <ShowcasePage
      entryId="story-blocks"
      title={(l) => (l === "fr" ? <>Blocs de <em>récit</em></> : <>Story <em>blocks</em></>)}
      tone="dark"
    >
      <Stories />
    </ShowcasePage>
  );
}

const WHEN: Record<"full" | "short" | "long", Localized> = {
  full: {
    fr: "Quand l'offre mérite une page entière : une ouverture, une séquence, des preuves, puis une seule action.",
    en: "When the offer deserves a whole page: an opening, a sequence, the proof, then one action.",
  },
  short: {
    fr: "Pour clore une page claire : un programme horaire, puis la réservation.",
    en: "To close a light page: a timed programme, then the booking.",
  },
  long: {
    fr: "Quand les étapes portent de longs noms : la colonne des libellés s'élargit, le titre passe au-dessus entre 1024 et 1280, l'action sous l'énoncé.",
    en: "When the stages carry long names: the label column widens, the title moves above between 1024 and 1280, the action under the statement.",
  },
};

const YEAR = {
  fr: {
    heading: ["L'année", "du domaine."],
    body: "Quatre saisons, chacune avec son travail à la vigne et au chai.",
    rows: [
      { index: "Hiver", label: "Taille à la main, cep par cep, sur tout le coteau", detail: "Deux bourgeons par sarment : moins de grappes, plus de concentration." },
      { index: "Printemps", label: "Labour entre les rangs et premiers traitements doux", detail: "Le sol respire ; le cuivre et le soufre seulement, au plus juste." },
      { index: "Été", label: "Effeuillage côté levant et éclaircissage des grappes", detail: "La lumière du matin sur les raisins, l'après-midi à l'ombre." },
      { index: "Automne", label: "Vendanges en caissettes et tri sur table au chai", detail: "Trois semaines, une parcelle après l'autre, au pas de la maturité." },
    ],
    lines: ["Une saison.", "Votre visite."],
    lead: "Chaque saison a sa visite : le travail en cours, puis la dégustation.",
    results: [
      { title: "2 h", detail: "visite et dégustation" },
      { title: "6 personnes", detail: "au plus par groupe" },
      { title: "25 €", detail: "déduits de tout achat" },
    ],
    cta: "Choisir une saison",
  },
  en: {
    heading: ["The estate's", "year."],
    body: "Four seasons, each with its own work in the vines and the cellar.",
    rows: [
      { index: "Winter", label: "Pruning by hand, vine by vine, across the whole slope", detail: "Two buds per cane: fewer bunches, more concentration." },
      { index: "Spring", label: "Ploughing between the rows and the first gentle treatments", detail: "The soil breathes; copper and sulphur only, kept to the minimum." },
      { index: "Summer", label: "Leaf thinning on the east side and green harvesting", detail: "Morning light on the grapes, the afternoon in the shade." },
      { index: "Autumn", label: "Harvest in small crates and table sorting in the cellar", detail: "Three weeks, one plot after another, at ripeness pace." },
    ],
    lines: ["One season.", "Your visit."],
    lead: "Each season has its visit: the work under way, then the tasting.",
    results: [
      { title: "2 h", detail: "visit and tasting" },
      { title: "6 guests", detail: "at most per group" },
      { title: "€25", detail: "deducted from any purchase" },
    ],
    cta: "Choose a season",
  },
} satisfies Localized<unknown>;

function Stories() {
  const { locale } = useLibraryLocale();
  const config = useMemo(() => buildStoryBlocksConfig(locale), [locale]);
  return (
    <>
      <ShowcaseVariant name="Story · dark" when={WHEN.full[locale]} rhythm="cinematic">
        <Story tone="dark" copy={config.copy} chapters={config.stories.harvest} />
      </ShowcaseVariant>
      <ShowcaseVariant name="Story · paper" when={WHEN.short[locale]} tone="paper" rhythm="cinematic">
        <Story tone="paper" copy={config.copy} chapters={config.stories.visit} />
      </ShowcaseVariant>
      <ShowcaseVariant name="Story · long names" when={WHEN.long[locale]} rhythm="cinematic">
        <Story tone="dark" copy={config.copy}>
          <IndexedRows heading={YEAR[locale].heading} body={YEAR[locale].body} surface="rows" labels="long" rows={YEAR[locale].rows} />
          <PayoffBand
            lines={YEAR[locale].lines}
            accentLine={1}
            lead={YEAR[locale].lead}
            results={YEAR[locale].results}
            splitFrom={1280}
            cta={{ label: YEAR[locale].cta, href: "/reservation" }}
          />
        </Story>
      </ShowcaseVariant>
    </>
  );
}
