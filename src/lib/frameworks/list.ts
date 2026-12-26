// The frameworks Abgin has a guide for, the most used ones first. Everything the website says about them starts here:
// the crystals of the home page, the tiles of the page Installation, the pages of their own and the footer.
import { guideFor } from "../docs/documents";
import { documentationVersions } from "../documentation-context";

const { docsNamespace: docs } = documentationVersions.default;

const names = [
  ["laravel", "Laravel"],
  ["react", "React"],
  ["vue", "Vue"],
  ["livewire", "Livewire"],
  ["nextjs", "Next.js"],
  ["nuxt", "Nuxt"],
  ["svelte", "Svelte"],
  ["angular", "Angular"],
  ["astro", "Astro"],
  ["django", "Django"],
  ["vite", "Vite"],
  ["html", "Plain HTML"],
] as const;

export type FrameworkId = (typeof names)[number][0];

export interface Framework {
  id: FrameworkId;
  name: string;
  /** The page about it: its own one, or its guide, or the page Installation when this version has no guide yet. */
  href: string;
}

/** The ones with a page of their own, such as /laravel/. */
const own: readonly FrameworkId[] = ["laravel", "react", "vue"];

/** Where its guide is. A version from before the guides has only the page Installation. */
export const guideOf = (id: FrameworkId) =>
  guideFor(`setup-${id}`) ? `${docs}installation/${id}/` : `${docs}installation/`;

export const frameworks: readonly Framework[] = names.map(([id, name]) => ({
  id,
  name,
  href: own.includes(id) ? `/${id}/` : guideOf(id),
}));
