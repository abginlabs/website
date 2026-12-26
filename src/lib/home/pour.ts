// Where each crystal stands in the two pictures of "Pour it into any project", in percent: from the left, from the top,
// its width and its height. The pictures are rendered with Blender, and the scene writes these numbers.
import type { FrameworkId } from "../frameworks/list";

export type Box = readonly [x: number, y: number, width: number, height: number];

/** On a wide screen: the first six on a step, the others in front of them. */
export const wide: Readonly<Record<FrameworkId, Box>> = {
  laravel: [8.4, 21.6, 11.3, 21.4],
  react: [21.7, 21.6, 11.2, 21.4],
  vue: [34.9, 21.6, 11, 21.4],
  livewire: [48.1, 21.6, 10.9, 21.4],
  nextjs: [61.2, 21.6, 11, 21.4],
  nuxt: [74.3, 21.6, 11.1, 21.4],
  svelte: [11.6, 50.2, 12.2, 24.5],
  angular: [25.9, 50.2, 12, 24.5],
  astro: [40.2, 50.2, 11.8, 24.5],
  django: [54.5, 50.2, 11.8, 24.5],
  vite: [68.6, 50.2, 12, 24.5],
  html: [82.7, 50.2, 12.1, 24.5],
};
/** On a phone: four steps, the first row on the highest one. */
export const tall: Readonly<Record<FrameworkId, Box>> = {
  laravel: [14, 11.6, 21.2, 14.7],
  react: [39.5, 11.6, 21.1, 14.7],
  vue: [64.8, 11.6, 21.2, 14.7],
  livewire: [12.5, 30.5, 22.1, 15.8],
  nextjs: [39, 30.5, 21.9, 15.8],
  nuxt: [65.4, 30.5, 22, 15.8],
  svelte: [11, 51, 23, 17.1],
  angular: [38.6, 51, 22.8, 17.1],
  astro: [66, 51, 22.9, 17.1],
  django: [9.3, 73.1, 24, 18.5],
  vite: [38.1, 73.1, 23.8, 18.5],
  html: [66.7, 73.1, 23.9, 18.5],
};
/** The front row has its reflection on the table, so more of the picture belongs to it. */
export const inFront: Readonly<Record<"wide" | "tall", readonly FrameworkId[]>> = {
  wide: ["svelte", "angular", "astro", "django", "vite", "html"],
  tall: ["django", "vite", "html"],
};
