/// <reference types="astro/client" />

// What scripts/abgin-vite.mjs makes of the chosen version.

declare module "virtual:abgin/demos" {
  import type { Scope } from "@abgin/core/lifecycle";
  import type { Site } from "./scripts/docs/site";

  /** What the samples of a page do by script. */
  export const demos: Record<
    string,
    () => Promise<{ start(page: HTMLElement, scope: Scope, site: Site): void }>
  >;
}

declare module "virtual:abgin/pictures" {
  /** The addresses of the pictures in the samples, by the name of their file. */
  export const pictures: Record<string, string>;
}
