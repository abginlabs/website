import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { openContextMenu } from "@abgin/ui/context-menu";
import { startRefresh } from "@abgin/ui/refresh";
import { keepHere, startDemo } from "./guide";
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

/** A screen that shows many things at once is as tall as they are, also when they wrap on a phone. */
function fitTo(sample: Element | null, device: HTMLElement) {
  if (!sample) return;
  const watcher = new ResizeObserver(() => {
    const { height } = sample.getBoundingClientRect();
    device.style.setProperty("--docs-device-height", `${String(Math.ceil(height) + 2)}px`);
  });
  watcher.observe(sample);
  scope.onDispose(() => watcher.disconnect());
}

function open(target: HTMLElement) {
  if (target instanceof HTMLDialogElement) target.showModal();
  else if (target.popover) {
    // From its own button, so it opens next to it.
    const button = document.querySelector<HTMLElement>(`[popovertarget="${target.id}"]`);
    if (button) button.click();
    else target.showPopover();
  } else if (target.matches("[data-context-menu]")) openContextMenu(target);
  else if (target.matches(".refresh")) startRefresh(target);
  else target.click();
}

/** What opens takes the keyboard with it, but the reader is still on the page, so they get it back. */
function withoutKeyboard(outside: Document, open: () => void) {
  const reader = outside.activeElement as HTMLElement | null;
  const frame = window.frameElement as HTMLElement | null;
  open();
  let left = 4;
  const giveBack = () => {
    if (reader !== frame && outside.activeElement === frame) {
      if (reader && reader !== outside.body) reader.focus({ preventScroll: true });
      else frame?.blur();
    }
    if (--left > 0) requestAnimationFrame(giveBack);
  };
  giveBack();
}

/** Opens something once, when the reader first sees the sample. */
function openWhenSeen(selector: string) {
  const watcher = new IntersectionObserver(
    (entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      watcher.disconnect();
      withoutKeyboard(window.parent.document, () =>
        document.querySelectorAll<HTMLElement>(selector).forEach(open),
      );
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

  const { sheets = "", glassSheets = "", opens, plain, room } = device.dataset;
  if (plain) stage.querySelector("[data-stage-photo]")?.remove();
  stage.classList.toggle("docs-screen-room", room !== undefined);
  stage.classList.toggle("docs-screen-room-middle", room === "middle");
  const names = (list: string) => list.split(" ").filter(Boolean);
  window.abginDocs.add("glass", names(glassSheets));
  await Promise.all([follow(), ...names(sheets).map(stylesheet)]);
  fill("around");
  fill("sample");
  stage.hidden = false;
  if (room === "middle") fitTo(stage.querySelector("[data-sample]"), device);
  keepHere(scope);
  mountPhotos(scope);
  autoInit(scope);
  await startDemo(device, stage, scope);
  if (opens) openWhenSeen(opens);
}
