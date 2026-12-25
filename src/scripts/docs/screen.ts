import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { keepHere } from "./guide";
import { mountPhotos } from "./photos";

const scope = createScope();
const stage = document.querySelector<HTMLElement>("docs-stage");
const device = window.frameElement?.parentElement;

const stylesheet = (href: string) =>
  new Promise<void>((done) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.onload = link.onerror = () => done();
    // These add to the framework's own rules, so they come after them.
    document.head.append(link);
  });

function fill(name: "around" | "sample") {
  const from = device?.querySelector<HTMLTemplateElement>(`template[data-${name}]`);
  if (from) stage?.querySelector(`[data-${name}]`)?.append(from.content.cloneNode(true));
}

/** Opens something once, when the reader first sees the sample. */
function openWhenSeen(selector: string) {
  const watcher = new IntersectionObserver(
    (entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      watcher.disconnect();
      document.querySelector<HTMLElement>(selector)?.showPopover();
    },
    { threshold: 0.9 },
  );
  watcher.observe(document.documentElement);
  scope.onDispose(() => watcher.disconnect());
}

if (stage && device) {
  const outside = window.parent;
  const page = outside.document.documentElement;
  const follow = () =>
    window.abginDocs.match(page.dataset["theme"] ?? "auto", outside.abginDocs.look);
  scope.listen(page, "docs:look", () => void follow());

  const { sheets = "", glassSheets = "", opens, plain } = device.dataset;
  if (plain) stage.querySelector("[data-stage-photo]")?.remove();
  const names = (list: string) => list.split(" ").filter(Boolean);
  window.abginDocs.add("glass", names(glassSheets));
  await Promise.all([follow(), ...names(sheets).map(stylesheet)]);
  fill("around");
  fill("sample");
  stage.hidden = false;
  keepHere(scope);
  mountPhotos(scope);
  autoInit(scope);
  if (opens) openWhenSeen(opens);
}
