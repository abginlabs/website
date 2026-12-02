import { configure, MEDIA, resolve } from "@abgin/core/config";
import { createScope, isDisposedError, type Scope } from "@abgin/core/lifecycle";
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

function mountDrawer(scope: Scope) {
  const layout = document.getElementById("documentation-layout");
  const trigger = document.getElementById("documentation-menu-trigger");
  const dialog = document.querySelector<HTMLDialogElement>("dialog#documentation-menu");
  if (!layout || !trigger || typeof dialog?.showModal !== "function") return;

  const narrow = matchMedia("(max-width: 51rem)");
  let loading = false;
  function enableDrawer() {
    if (loading || !narrow.matches) return;
    loading = true;
    void scope
      .settle(() => import("@abgin/ui/drawer"))
      .then(({ drawer }) => {
        drawer.mount(document);
        scope.onDispose(() => drawer.unmount(document));
        trigger!.hidden = false;
        layout!.dataset["drawerReady"] = "";
      })
      .catch((error: unknown) => {
        if (!isDisposedError(error)) loading = false;
      });
  }
  scope.listen(narrow, "change", enableDrawer);
  enableDrawer();
}

function mountPreferences(
  scene: HTMLElement,
  surface: HTMLElement,
  appearance: HTMLSelectElement,
  theme: HTMLSelectElement,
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

  scope.listen(appearance, "change", () => {
    const url = new URL(location.href);
    if (url.searchParams.get("appearance") === "standard") {
      url.searchParams.delete("appearance");
      history.replaceState(history.state, "", url);
    }
    const value = { ...activePreferences(), appearance: readAppearance(appearance.value) };
    apply(value);
    savePreferences(value);
  });
  scope.listen(theme, "change", () => {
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
const surface = document.getElementById("site-navbar");
const appearance = document.querySelector<HTMLSelectElement>("#appearance-select");
const theme = document.querySelector<HTMLSelectElement>("#theme-select");
const status = document.getElementById("site-appearance-status");
const trigger = document.querySelector<HTMLButtonElement>(".appearance-toggle");
if (scene && surface && appearance && theme && status && trigger) {
  mountPreferences(scene, surface, appearance, theme, status);
  trigger.disabled = false;
}

mountDrawer(scope);
mountDocumentationSearch(scope);
