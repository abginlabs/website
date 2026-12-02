import { configure, MEDIA, resolve } from "@abgin/core/config";
import { createScope, isDisposedError, type Scope } from "@abgin/core/lifecycle";
import type { GlassLoader, SurfaceManifest } from "@abgin/glass";

type Mode = "standard" | "glass" | "optical";

export function mountOpticalExample(root: HTMLElement, scope: Scope) {
  const scene = root.querySelector<HTMLElement>("#background");
  const surface = scene?.querySelector<HTMLElement>("#navbar");
  const image = scene?.querySelector<HTMLImageElement>("img.background-media");
  const controls = root.querySelector<HTMLFieldSetElement>("#optical-controls");
  const scrim = controls?.querySelector<HTMLInputElement>("#optical-scrim");
  const transparency = controls?.querySelector<HTMLInputElement>("#optical-reduce");
  const failure = controls?.querySelector<HTMLInputElement>("#optical-fail");
  const status = root.querySelector<HTMLElement>("#optical-status");
  const view = root.ownerDocument.defaultView;
  if (!scene || !surface || !image || !controls || !scrim || !transparency || !failure || !status || !view) {
    throw new Error("The optical example is missing its scene or controls.");
  }

  const originalImage = image.src;
  const buttons = Array.from(controls.querySelectorAll<HTMLButtonElement>("[data-mode]"));
  let mode: Mode = "standard";
  let loader: GlassLoader | undefined;
  let attempt: Scope | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let failureNote = "";

  function inspect() {
    const controller = loader?.controller;
    return {
      mode,
      loader: loader?.state ?? "inactive",
      surface: controller?.inspect(surface!),
      source: controller?.sources().find(({ element }) => element === image),
      stats: controller?.stats(),
    };
  }

  function describe() {
    const result = inspect();
    const reason = result.surface?.classification?.reason;
    let message: string;
    if (mode === "standard") message = "Standard";
    else if (resolve(scene!).reducedTransparency || view!.matchMedia(MEDIA.forcedColors).matches) {
      message = "CSS Glass · reduced transparency";
    } else if (image!.complete && image!.naturalWidth === 0) {
      message = "CSS Glass · image unavailable";
    } else if (result.surface?.path === "layer" && result.stats?.backend.state === "ready") {
      message = "Optical Glass · WebGL 2";
    } else if (mode === "optical" && reason === "background-composition") {
      message = "CSS Glass · additional paint over the image";
    } else if (mode === "optical" && failureNote) {
      message = "CSS Glass · " + failureNote;
    } else if (mode === "optical" && result.stats?.backend.state === "failed") {
      message = "CSS Glass · WebGL 2 unavailable";
    } else {
      message = "CSS Glass";
    }
    if (status!.textContent !== message) status!.textContent = message;
  }

  // The engine reacts to native source and attribute changes. Only the status label samples its asynchronous result.
  function refreshStatus() {
    clearTimeout(timer);
    describe();
    if (mode !== "optical") return;
    let samples = 14;
    const update = () => {
      describe();
      if (--samples > 0) timer = setTimeout(update, 125);
    };
    timer = setTimeout(update, 100);
  }

  function stopRenderer() {
    attempt?.dispose();
    attempt = undefined;
    loader?.close();
    loader = undefined;
    clearTimeout(timer);
  }

  async function enableOptics() {
    const active = scope.child();
    attempt = active;
    try {
      const [glass, webgl, metadata] = await active.settle(() =>
        Promise.all([import("@abgin/glass/loader"), import("@abgin/glass/webgl"), import("@abgin/css/surfaces.json")]),
      );
      const backend = webgl.createWebGLDescriptor({
        allowSoftware: new URL(view!.location.href).searchParams.has("software"),
      });
      if (!backend.supported()) {
        failureNote = "WebGL 2 unavailable";
        refreshStatus();
        return;
      }
      const manifest = metadata.default as SurfaceManifest;
      loader = glass.createGlassLoader({
        document: root.ownerDocument,
        surfaces: manifest.surfaces.filter(({ selector }) => selector === ".navbar"),
        backends: [backend],
      });
      await active.settle(() => loader!.update());
      refreshStatus();
    } catch (error) {
      if (isDisposedError(error)) return;
      failureNote = "optical renderer unavailable";
      stopRenderer();
      refreshStatus();
    }
  }

  function select(next: Mode) {
    if (mode === next) return;
    stopRenderer();
    failureNote = "";
    mode = next;
    configure({ appearance: next === "standard" ? "standard" : "glass" }, { root: scene! });
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset["mode"] === next));
    if (next === "optical") void enableOptics();
    refreshStatus();
  }

  for (const button of buttons) {
    scope.listen(button, "click", () => select(button.dataset["mode"] as Mode));
  }
  scope.listen(scrim, "change", () => {
    scene.toggleAttribute("data-demo-scrim", scrim.checked);
    refreshStatus();
  });
  scope.listen(transparency, "change", () => {
    configure({ transparency: transparency.checked ? "reduced" : null }, { root: scene });
    refreshStatus();
  });
  scope.listen(failure, "change", () => {
    image.src = failure.checked
      ? new URL("./intentionally-unavailable.png", root.ownerDocument.baseURI).href
      : originalImage;
    refreshStatus();
  });
  for (const event of ["load", "error"]) scope.listen(image, event, refreshStatus);
  for (const query of [MEDIA.reducedTransparency, MEDIA.forcedColors]) {
    scope.listen(view.matchMedia(query), "change", refreshStatus);
  }
  const layers = scope.track(new MutationObserver(describe));
  layers.observe(surface, { childList: true });
  scope.listen(view, "pagehide", (event) => {
    if ((event as PageTransitionEvent).persisted && mode === "optical") select("glass");
    if (!(event as PageTransitionEvent).persisted) scope.dispose();
  });
  const sceneAccess = scene as HTMLElement & { inspectOptical?: typeof inspect };
  sceneAccess.inspectOptical = inspect;
  scope.onDispose(() => {
    stopRenderer();
    delete sceneAccess.inspectOptical;
    controls.disabled = true;
  });
  controls.disabled = false;
  return inspect;
}

const root = document.getElementById("optical-example");
if (root) mountOpticalExample(root, createScope());
