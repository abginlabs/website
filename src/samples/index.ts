import type { ComponentGuide } from "../lib/docs/sample";

const files = import.meta.glob<ComponentGuide>(["./*.ts", "!./index.ts", "!./*.demo.ts"], {
  eager: true,
  import: "guide",
});

/** The guide of a component, once its page is written the new way. */
export function guideFor(id: string): ComponentGuide | undefined {
  return files[`./${id}.ts`];
}
