import "../foundation";
import "../controls";
import "./dossier.css";
import "./dossier.theme.css";

export { Dossier, type DossierProps, type DossierRouteProps, type DossierLegacyProps } from "./Dossier";
export { dossierRoutes, dossierViewImages, dossierViewMedia, type DossierView, type DossierViewImage } from "./routes";
export { SelectionBoard, SELECTION_BOARD_LAYOUTS, type SelectionBoardProps, type SelectionBoardLayout, type SelectionTile } from "./Board";
export { DossierLoader, type DossierLoaderProps } from "./Loader";
export {
  DossierChapter,
  ChapterHead,
  ChapterFigure,
  ChapterSplit,
  ChapterRows,
  ChapterSpecimen,
  ChapterPayoff,
  type DossierChapterProps,
  type ChapterHeadProps,
  type ChapterFigureProps,
  type ChapterRow,
  type ChapterRowsProps,
  type ChapterPayoffProps,
} from "./Chapters";
export { buildDossierConfig, dossierCopy } from "./dossier.config";
export type { DossierConfig, DossierItem, DossierEntry, DossierEntryContext, DossierMedia, DossierCopy, DossierItemCopy, DossierOpening, DossierComposition, DossierTileMedia, DossierDirectLoad, Locale } from "./types";
export { DOSSIER_COMPOSITIONS, DOSSIER_TILE_MEDIA, DOSSIER_DIRECT_LOADS } from "./types";
export { DOSSIER_CHAPTER_VARIANTS, CHAPTER_ROWS_SURFACES, CHAPTER_ROWS_MARKERS, CHAPTER_ROWS_SPANS, type DossierChapterVariant, type ChapterRowsSurface, type ChapterRowsMarker, type ChapterRowsSpan } from "./Chapters";
export {
  useDossierFeed,
  dossierFeed,
  FEED_PAGE_SIZE,
  FEED_BATCH_CAP,
  type DossierFeedSource,
  type DossierFeedSnapshot,
  type DossierFeedOptions,
  type DossierFeedPageData,
} from "./feed";
export { feedEntry, type DossierFeedArticle } from "./FeedBoard";
export type { DossierFeed, DossierFeedCopy, DossierFeedStatus, DossierItemBoard, DossierFeedCards, DossierImportance } from "./types";
export { DOSSIER_ITEM_BOARDS, DOSSIER_FEED_CARDS, DOSSIER_IMPORTANCE } from "./types";
