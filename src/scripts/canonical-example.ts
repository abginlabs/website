import { createScope } from "@abgin/core/lifecycle";
import { mountClipboard } from "@abgin/ui/clipboard";
import { tabs } from "@abgin/ui/tabs";
import { readTheme } from "./site-appearance";

const scope = createScope();
const root = document.documentElement;
const frames = new Set<HTMLIFrameElement>();

function examplePreferences() {
  return {
    theme: readTheme(root.dataset["theme"]),
    appearance: root.dataset["appearance"] === "standard" ? "standard" : "glass",
  };
}

function updateFrame(frame: HTMLIFrameElement) {
  frame.contentWindow?.postMessage(
    { type: "abgin:example-preferences", ...examplePreferences() },
    location.origin,
  );
}

const lazy = scope.track(
  new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLIFrameElement)) continue;
        const path = target.dataset["canonicalPreview"];
        if (!path) continue;
        const url = new URL(path, location.origin);
        if (url.origin !== location.origin || !url.pathname.startsWith("/examples/")) continue;
        const { theme, appearance } = examplePreferences();
        // The frame positions the focused specimen with its label or card. Keep native fragments for the no-JS link.
        if (url.searchParams.has("focus")) url.hash = "";
        url.searchParams.set("theme", theme);
        url.searchParams.set("appearance", appearance);
        scope.listen(target, "load", () => updateFrame(target));
        target.src = url.href;
        target.removeAttribute("tabindex");
        frames.add(target);
        lazy.unobserve(target);
      }
    },
    { rootMargin: "160px 0px" },
  ),
);
const preferences = scope.track(new MutationObserver(() => frames.forEach(updateFrame)));
preferences.observe(root, { attributeFilter: ["data-theme", "data-appearance"] });

// The Button specimen also mounts the same document-level behavior; Abgin mounts it just once.
mountClipboard(document, scope);
for (const example of document.querySelectorAll<HTMLElement>("[data-canonical-tabs]")) {
  const list = example.querySelector<HTMLElement>('[role="tablist"]');
  if (!list) continue;
  for (const text of example.querySelectorAll<HTMLElement>("[data-canonical-text]")) {
    // DOM assignment preserves the original line endings, including CRLF and leading newlines.
    text.textContent = decodeURIComponent(text.dataset["canonicalText"] ?? "");
    delete text.dataset["canonicalText"];
  }
  for (const actions of example.querySelectorAll<HTMLElement>("[data-canonical-copy]"))
    actions.hidden = false;
  const frame = example.querySelector<HTMLIFrameElement>("[data-canonical-preview]");
  if (frame) {
    frame.hidden = false;
    lazy.observe(frame);
  }
  list.hidden = list.childElementCount < 2;
  if (!list.hidden) {
    for (const panel of example.querySelectorAll<HTMLElement>("[data-canonical-panel]")) {
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", panel.id + "-tab");
    }
    tabs.mount(example);
    scope.onDispose(() => tabs.unmount(example));
  }
}

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
