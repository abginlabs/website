import type { Scope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { mountClipboard } from "@abgin/ui/clipboard";
import { mountKnobs } from "./knobs";
import { mountPhotos } from "./photos";
import { mountTemplates } from "./templates";

const demos = import.meta.glob<{ start(page: HTMLElement, scope: Scope): void }>(
  "../../samples/*.demo.ts",
);

/** A row that is closed hides its text from a link that points into it, so the row opens. */
function openTarget() {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const row = target?.closest("details");
  if (row) row.open = true;
}

/** A press on another page in a menu marks it as the one people are on, as the reader's app would. */
function moveCurrent(link: Element) {
  const menu = link.closest("nav, .menu, .tree");
  if (!menu || menu.matches(".pagination, .breadcrumbs") || link.ariaDisabled === "true") return;
  const current = menu.querySelector('[aria-current="page"]');
  if (current?.className !== link.className) return;
  current.removeAttribute("aria-current");
  link.setAttribute("aria-current", "page");
}

/** Links and forms of a sample belong to the reader's app. Here they stay on the page. */
export function keepHere(scope: Scope) {
  const inSample = (event: Event) => (event.target as Element).closest("docs-stage");
  scope.listen(document, "submit", (event) => {
    // The form of a dialog leads nowhere. It only closes the dialog.
    if (inSample(event) && !(event.target as Element).matches('[method="dialog"]'))
      event.preventDefault();
  });
  scope.listen(document, "click", (event) => {
    const link = inSample(event) && (event.target as Element).closest('a[href="#"]');
    if (!link) return;
    event.preventDefault();
    moveCurrent(link);
  });
}

/** Runs what the samples of a component do by script: `from` names the component, `place` has the samples. */
export async function startDemo(from: HTMLElement, place: HTMLElement, scope: Scope) {
  const demo = await demos[`../../samples/${from.dataset["document"]}.demo.ts`]?.();
  if (!scope.disposed) demo?.start(place, scope);
}

/** Brings the samples of a component page to life. */
export async function mountGuide(page: HTMLElement, scope: Scope) {
  keepHere(scope);
  mountPhotos(scope);
  mountKnobs(scope);
  mountTemplates(page.querySelectorAll<HTMLImageElement>("[data-template]"), scope);
  autoInit(scope);
  mountClipboard(document, scope);
  scope.listen(window, "hashchange", openTarget);
  openTarget();
  await startDemo(page, page, scope);
}
