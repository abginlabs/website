import type { Scope } from "@abgin/core/lifecycle";
import { kindPlace, kinds, stylePlace } from "../../lib/docs/kinds";
import { preferenceKey, savePreferences, storedPreferences } from "../site-appearance";

interface Look {
  style: string;
  theme: string;
  /** The kind of the text fields. */
  kind: string;
}

declare global {
  interface Window {
    /** Set by first-paint.js in the head of every documentation page. */
    abginDocs: {
      readonly look: Look;
      choose(change: Partial<Look>): Promise<void>;
      setMode(mode: "auto" | "light" | "dark"): void;
      match(mode: string, look: Look): Promise<void>;
      restore(): Promise<void>;
      add(style: string, files: readonly string[]): void;
      prepare(themes?: readonly string[]): Promise<unknown>;
    };
  }
}

const lookKey = "abgin.docs.look";
const root = document.documentElement;
const night = matchMedia("(prefers-color-scheme: dark)");

export function isDark() {
  const mode = root.dataset["theme"];
  return mode === "auto" ? night.matches : mode === "dark";
}

/** Tells when the components changed their look, or the page went light or dark. */
export function onLook(scope: Scope, tell: () => void) {
  scope.listen(root, "docs:look", tell);
  scope.listen(night, "change", tell);
}

export type Mode = "auto" | "light" | "dark";

/** Turns the whole page light or dark, or lets it follow the device, and remembers it. */
export function chooseMode(theme: Mode) {
  savePreferences({ appearance: storedPreferences()?.appearance ?? "glass", theme });
  window.abginDocs.setMode(theme);
}

function mountMode(scope: Scope) {
  const button = document.querySelector<HTMLButtonElement>("[data-docs-mode]");
  if (!button) return;
  const show = () => button.setAttribute("aria-pressed", String(isDark()));
  scope.listen(button, "click", () => {
    const next = isDark() ? "light" : "dark";
    // Back at what the device says, the page follows the device again.
    chooseMode((next === "dark") === night.matches ? "auto" : next);
  });
  onLook(scope, show);
  show();
}

function mountMenu(scope: Scope, name: keyof Look) {
  const radios = document.querySelectorAll<HTMLInputElement>(`input[name="docs-${name}"]`);
  const show = () => {
    for (const radio of radios) radio.checked = radio.value === window.abginDocs.look[name];
  };
  for (const radio of radios) {
    scope.listen(radio, "change", () => {
      // Without a connection the look stays as it was, and so does the mark in the menu.
      window.abginDocs.choose({ [name]: radio.value }).catch(show);
    });
  }
  onLook(scope, show);
  show();
}

/** The code follows the choices: the class of the kind of a text field, and the name of the style in a command. */
function mountPlaces(scope: Scope) {
  const kindPlaces = document.querySelectorAll("[data-docs-kind]");
  const stylePlaces = document.querySelectorAll("b[data-docs-style]");
  const copies = document.querySelectorAll<HTMLElement>("[data-docs-copy-places]");
  if (!copies.length) return;
  const show = () => {
    const { kind, style } = window.abginDocs.look;
    const name = kind === kinds[0][0] ? "" : ` field-${kind}`;
    for (const place of kindPlaces) place.textContent = name;
    for (const place of stylePlaces) place.textContent = style;
    for (const { dataset } of copies)
      dataset["docsCopy"] = dataset["docsCopyPlaces"]
        ?.replaceAll(kindPlace, name)
        .replaceAll(stylePlace, style);
  };
  onLook(scope, show);
  show();
}

export function mountLooks(scope: Scope) {
  mountMode(scope);
  mountMenu(scope, "style");
  mountMenu(scope, "theme");
  mountMenu(scope, "kind");
  mountPlaces(scope);

  const opener = document.querySelector<HTMLElement>('[popovertarget="docs-styles"]');
  if (opener) {
    for (const hint of ["pointerenter", "focus", "click"])
      scope.listen(opener, hint, () => void window.abginDocs.prepare());
  }
  // The six styles stand on the page itself.
  if (document.querySelector(".docs-picks .docs-looks")) void window.abginDocs.prepare();

  scope.listen(window, "pageshow", (event) => {
    if ((event as PageTransitionEvent).persisted) void window.abginDocs.restore();
  });
  scope.listen(window, "storage", (event) => {
    const { key } = event as StorageEvent;
    if (key === null || key === preferenceKey || key === lookKey) void window.abginDocs.restore();
  });
}
