import type { Scope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { mountClipboard } from "@abgin/ui/clipboard";
import { mountKnobs } from "./knobs";
import { mountPhotos } from "./photos";

const demos = import.meta.glob<{ start(page: HTMLElement): void }>("../../samples/*.demo.ts");

/** A row that is closed hides its text from a link that points into it, so the row opens. */
function openTarget() {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const row = target?.closest("details");
  if (row) row.open = true;
}

/** Brings the samples of a component page to life. */
export async function mountGuide(page: HTMLElement, scope: Scope) {
  mountPhotos(scope);
  mountKnobs(scope);
  autoInit(scope);
  mountClipboard(document, scope);
  scope.listen(window, "hashchange", openTarget);
  openTarget();
  const demo = await demos[`../../samples/${page.dataset["document"]}.demo.ts`]?.();
  if (!scope.disposed) demo?.start(page);
}
