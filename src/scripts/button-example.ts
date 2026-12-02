import { configure, MEDIA, resolve } from "@abgin/core/config";
import { createScope } from "@abgin/core/lifecycle";
import { mountClipboard } from "@abgin/ui/clipboard";
import { tabs } from "@abgin/ui/tabs";
import { registerOpticalScene } from "./optical-scenes";
import { readAppearance } from "./site-appearance";

const scope = createScope();
scope.listen(window, "pagehide", (event) => {
  if (!(event as PageTransitionEvent).persisted) scope.dispose();
});

const example = document.getElementById("button-example-tabs");
const tabList = example?.querySelector<HTMLElement>('[role="tablist"]');
const copyActions = document.getElementById("button-copy-actions");

if (example && tabList && copyActions) {
  mountClipboard(document, scope);
  for (const panel of example.querySelectorAll<HTMLElement>("[data-example-panel]")) {
    const tabId = panel.dataset["examplePanel"];
    if (tabId) {
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tabId);
    }
  }
  tabList.hidden = false;
  copyActions.hidden = false;
  tabs.mount(example);
  scope.onDispose(() => tabs.unmount(example));
}

const settings = document.getElementById("sample-appearance-settings");
const appearance = document.querySelector<HTMLSelectElement>("#sample-appearance-select");
const scene = document.getElementById("optical-scene");
const surface = document.getElementById("optical-surface");
const status = document.getElementById("optical-status");

if (settings && appearance && scene && surface && status) {
  const image = document.createElement("img");
  image.className = "background-media";
  image.alt = "";
  image.decoding = "async";
  image.width = 1440;
  image.height = 960;
  image.sizes = "(max-width: 48rem) calc(100vw - 2rem), 44rem";

  const mode = () => readAppearance(appearance.value);
  const updateOptical = registerOpticalScene(
    {
      scene,
      surface,
      image,
      source: image,
      appearance: mode,
      setStatus(message) {
        if (status.textContent !== message) status.textContent = message;
      },
    },
    scope,
  );

  let imageTheme = "";
  const update = () => {
    const current = mode();
    configure({ appearance: current === "standard" ? "standard" : "glass" }, { root: scene });
    if (current === "standard") {
      image.remove();
    } else {
      const theme = resolve(scene).colorScheme === "dark" ? "dark" : "light";
      if (theme !== imageTheme || !image.isConnected) {
        imageTheme = theme;
        const asset = "/art/estuary-" + theme;
        image.srcset = asset + "-compact.jpg 720w, " + asset + ".jpg 1440w";
        image.src = asset + "-compact.jpg";
        if (!image.isConnected) scene.prepend(image);
      }
    }
    updateOptical();
  };

  scope.listen(appearance, "change", update);
  scope.listen(matchMedia(MEDIA.dark), "change", update);
  const themeChanges = scope.track(new MutationObserver(update));
  themeChanges.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  update();
  settings.hidden = false;
}
