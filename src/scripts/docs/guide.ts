import { demos } from "virtual:abgin/demos";
import type { Scope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { mountClipboard } from "@abgin/ui/clipboard";
import { mountDrift } from "./drift";
import { mountKnobs } from "./knobs";
import { mountPhotos } from "./photos";
import { mountRows } from "./rows";
import { site } from "./site";
import { mountTemplates } from "./templates";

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
  const demo = await demos[from.dataset["document"] ?? ""]?.();
  if (!scope.disposed) demo?.start(place, scope, site);
}

/** Brings the samples of a component page to life. */
export async function mountGuide(page: HTMLElement, scope: Scope) {
  keepHere(scope);
  mountPhotos(scope);
  mountDrift(scope);
  mountKnobs(scope);
  mountTemplates(page.querySelectorAll<HTMLImageElement>("[data-template]"), scope);
  autoInit(scope);
  mountClipboard(document, scope);
  mountRows(scope);
  await startDemo(page, page, scope);
}
