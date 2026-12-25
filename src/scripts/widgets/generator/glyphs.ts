// The few icons that the panel draws while you work. What stands on the page from the start is drawn when it is built.
import {
  ArrowDown02Icon,
  ArrowTurnBackwardIcon,
  ArrowUp02Icon,
  Delete02Icon,
  Image01Icon,
  PlusSignIcon,
  RefreshIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { drawn, SVG } from "./icons";

const GLYPHS = {
  "arrow-down-02": ArrowDown02Icon,
  "arrow-turn-backward": ArrowTurnBackwardIcon,
  "arrow-up-02": ArrowUp02Icon,
  "delete-02": Delete02Icon,
  "image-01": Image01Icon,
  "plus-sign": PlusSignIcon,
  refresh: RefreshIcon,
  "tick-02": Tick02Icon,
};
export type GlyphName = keyof typeof GLYPHS;
export const drawGlyph = (name: string): string =>
  `<svg class="icon" ${SVG}>${name in GLYPHS ? drawn(GLYPHS[name as GlyphName]) : ""}</svg>`;
