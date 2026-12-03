import { configure, MEDIA, resolve } from "@abgin/core/config";
import { createScope, type Scope } from "@abgin/core/lifecycle";
import { appbar } from "@abgin/ui-release/appbar";
import { sheet } from "@abgin/ui-release/sheet";
import { tabbar } from "@abgin/ui-release/tabbar";
import { registerOpticalScene } from "./optical-scenes";
import { mountDocumentationSearch } from "./search-controller";
import {
  preferenceKey,
  readAppearance,
  readTheme,
  savePreferences,
  storedPreferences,
  type WebsitePreferences,
} from "./site-appearance";

const scope = createScope();
scope.listen(window, "pagehide", (event) => {
  if (!(event as PageTransitionEvent).persisted) scope.dispose();
});

/** A group of radios read and written like one control. */
interface Choice {
  value: string;
  element: HTMLElement;
}

function radioChoice(group: HTMLElement): Choice {
  const radios = () => [...group.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  return {
    element: group,
    get value() {
      return radios().find((radio) => radio.checked)?.value ?? "";
    },
    set value(next: string) {
      for (const radio of radios()) radio.checked = radio.value === next;
    },
  };
}

/** The bars: the app bar hands the large title over, the tab bar minimizes, sheets follow a pull. */
function mountBars(scope: Scope) {
  // A long trail of breadcrumbs scrolls sideways on phones; start at its end, where the current page is.
  const crumbs = document.querySelector<HTMLElement>(
    ".docs-breadcrumbs > ol, .docs-breadcrumbs > ul",
  );
  if (crumbs && crumbs.scrollWidth > crumbs.clientWidth) {
    crumbs.scrollLeft =
      getComputedStyle(crumbs).direction === "rtl" ? -crumbs.scrollWidth : crumbs.scrollWidth;
  }
  const heading = document.querySelector<HTMLElement>("main h1");
  heading?.classList.add("appbar-large-title");
  const bar = document.querySelector<HTMLElement>("[data-site-appbar]");
  if (bar) {
    appbar.mount(bar);
    scope.onDispose(() => appbar.unmount(bar));
  }
  const dock = document.getElementById("site-tabbar");
  if (dock) {
    tabbar.mount(dock);
    scope.onDispose(() => tabbar.unmount(dock));
  }
  sheet.mount(document);
  scope.onDispose(() => sheet.unmount(document));

  // A link in the outline sheet closes it, so the page can scroll to the section.
  const outlineSheet = document.querySelector<HTMLDialogElement>("#docs-outline-sheet");
  if (outlineSheet) {
    scope.listen(outlineSheet, "click", (event) => {
      if ((event.target as Element | null)?.closest("a[href^='#']")) outlineSheet.close();
    });
  }
  // A link in the sidebar panel closes it on phones.
  const sidebar = document.getElementById("docs-sidebar");
  if (sidebar?.hidePopover) {
    scope.listen(sidebar, "click", (event) => {
      if ((event.target as Element | null)?.closest("a[href]") && sidebar.matches(":popover-open"))
        sidebar.hidePopover();
    });
  }
}

/** Marks the outline link of the section being read. */
function mountOutlineSpy(scope: Scope) {
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".docs-outline-link[href^='#']")];
  if (links.length === 0 || typeof IntersectionObserver !== "function") return;
  const ids = [...new Set(links.map((link) => decodeURIComponent(link.hash.slice(1))))];
  const targets = ids
    .map((id) => document.getElementById(id))
    .filter((target): target is HTMLElement => target !== null);
  if (targets.length === 0) return;

  const visible = new Set<HTMLElement>();
  let current = "";
  const mark = (id: string) => {
    if (id === current) return;
    current = id;
    for (const link of links) {
      if (decodeURIComponent(link.hash.slice(1)) === id)
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };
  const update = () => {
    const first = targets.find((target) => visible.has(target));
    if (first) {
      mark(first.id);
      return;
    }
    // Between headings: the last one above the reading line.
    const line = innerHeight * 0.3;
    let above = "";
    for (const target of targets) {
      if (target.getBoundingClientRect().top < line) above = target.id;
      else break;
    }
    mark(above);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target as HTMLElement);
        else visible.delete(entry.target as HTMLElement);
      }
      update();
    },
    { rootMargin: "-80px 0px -60% 0px" },
  );
  for (const target of targets) observer.observe(target);
  scope.onDispose(() => observer.disconnect());
  update();
}

function mountPreferences(
  scene: HTMLElement,
  surface: HTMLElement,
  appearance: Choice,
  theme: Choice,
  status: HTMLElement,
) {
  const root = document.documentElement;
  const artwork = document.createElement("picture");
  artwork.id = "site-artwork";
  artwork.className = "background-media";

  const source = document.createElement("source");
  source.type = "image/avif";
  source.sizes = scene.dataset["artworkSizes"] ?? "100vw";
  const image = document.createElement("img");
  image.sizes = source.sizes;
  image.alt = "";
  image.width = 1440;
  image.height = 960;
  image.decoding = "async";
  image.fetchPriority = "high";
  artwork.append(source, image);
  scene.prepend(artwork);

  function activePreferences(): WebsitePreferences {
    return {
      appearance: root.hasAttribute("data-site-optical")
        ? "optical"
        : readAppearance(root.dataset["appearance"]),
      theme: readTheme(root.dataset["theme"]),
    };
  }

  const optical = registerOpticalScene(
    {
      scene,
      surface,
      image,
      source: artwork,
      appearance: () => activePreferences().appearance,
      setStatus(message) {
        if (status.textContent !== message) status.textContent = message;
        status.hidden = message === "CSS Glass" || message === "Standard";
      },
    },
    scope,
  );

  let currentAsset = "";
  function updateArtwork() {
    const color = resolve(root).colorScheme === "dark" ? "dark" : "light";
    const jpegOnly = activePreferences().appearance === "optical";
    const asset = `/art/estuary-${color}`;
    const identity = `${asset}:${jpegOnly}`;
    if (currentAsset !== identity) {
      currentAsset = identity;
      source.srcset = `${asset}-compact.avif 720w, ${asset}.avif 1440w`;
      source.media = jpegOnly ? "not all" : "all";
      image.srcset = `${asset}-compact.jpg 720w, ${asset}.jpg 1440w`;
      image.src = `${asset}-compact.jpg`;
    }
    optical();
  }

  function apply(value: WebsitePreferences) {
    configure({
      appearance: value.appearance === "standard" ? "standard" : "glass",
      theme: value.theme,
    });
    root.toggleAttribute("data-site-optical", value.appearance === "optical");
    appearance.value = value.appearance;
    theme.value = value.theme;
    updateArtwork();
  }

  function restore() {
    const saved = storedPreferences();
    if (!saved) return;
    if (new URLSearchParams(location.search).get("appearance") === "standard") {
      saved.appearance = "standard";
    }
    apply(saved);
  }

  scope.listen(appearance.element, "change", () => {
    const url = new URL(location.href);
    if (url.searchParams.get("appearance") === "standard") {
      url.searchParams.delete("appearance");
      history.replaceState(history.state, "", url);
    }
    const value = {
      ...activePreferences(),
      appearance: readAppearance(appearance.value),
    };
    apply(value);
    savePreferences(value);
  });
  scope.listen(theme.element, "change", () => {
    const value = { ...activePreferences(), theme: readTheme(theme.value) };
    apply(value);
    savePreferences(value);
  });
  scope.listen(matchMedia(MEDIA.dark), "change", updateArtwork);
  scope.listen(window, "pageshow", (event) => {
    if ((event as PageTransitionEvent).persisted) restore();
  });
  scope.listen(window, "storage", (event) => {
    const key = (event as StorageEvent).key;
    if (key === null || key === preferenceKey) restore();
  });
  apply(activePreferences());
}

const scene = document.getElementById("site-environment");
// The glass that optical rendering draws: the home page hero card, or the app bar's controls elsewhere.
const surface =
  document.querySelector<HTMLElement>("[data-site-surface]") ??
  document.getElementById("site-navbar");
const appearanceGroup = document.getElementById("appearance-select");
const themeGroup = document.getElementById("theme-select");
const status = document.getElementById("site-appearance-status");
const trigger = document.querySelector<HTMLButtonElement>(".appearance-toggle");
if (scene && surface && appearanceGroup && themeGroup && status && trigger) {
  mountPreferences(scene, surface, radioChoice(appearanceGroup), radioChoice(themeGroup), status);
  trigger.disabled = false;
}

mountBars(scope);
mountOutlineSpy(scope);
mountDocumentationSearch(scope);
