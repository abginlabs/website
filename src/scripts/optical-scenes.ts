import { MEDIA, resolve } from "@abgin/core/config";
import { createScope, isDisposedError, type Scope } from "@abgin/core/lifecycle";
import type { createOpticalSession, OpticalTarget } from "./optical-preview";
import type { WebsiteAppearance } from "./site-appearance";

interface SceneOptions extends OpticalTarget {
  image: HTMLImageElement;
  source: HTMLElement;
  appearance: () => WebsiteAppearance;
}

const lifetime = createScope();
const scenes = new Set<SceneOptions>();
const visible = new Set<Element>();
let pending: Scope | undefined;
let session: ReturnType<typeof createOpticalSession> | undefined;
let visibility: IntersectionObserver | undefined;
let paused = false;

function stop() {
  pending?.dispose();
  pending = undefined;
  session = undefined;
}

function allowed(scene: HTMLElement) {
  return !resolve(scene).reducedTransparency && !matchMedia(MEDIA.forcedColors).matches;
}

function requestedScenes() {
  return [...scenes].filter(
    ({ scene, surface, image, appearance }) =>
      appearance() === "optical" &&
      allowed(scene) &&
      visible.has(surface) &&
      image.complete &&
      image.naturalWidth > 0,
  );
}

function describe({ scene, surface, image, appearance, setStatus }: SceneOptions) {
  const mode = appearance();
  if (mode === "standard") setStatus("Standard");
  else if (!allowed(scene)) setStatus("Glass with reduced transparency.");
  else if (image.isConnected && image.complete && image.naturalWidth === 0) {
    setStatus("The background image could not load. CSS Glass is active.");
  } else if (mode === "glass") setStatus("CSS Glass");
  else if (typeof window.WebGL2RenderingContext !== "function") {
    setStatus("WebGL 2 is unavailable. CSS Glass is active.");
  } else if (!session || !visible.has(surface) || !image.complete) {
    setStatus("CSS Glass is active while the optical source becomes available.");
  }
}

function update() {
  if (paused) return;
  const optedIn = [...scenes].some(({ appearance }) => appearance() === "optical");
  if (!visibility && optedIn) {
    visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      update();
    });
    for (const { surface } of scenes) visibility.observe(surface);
  } else if (!optedIn && visibility) {
    visibility.disconnect();
    visibility = undefined;
    visible.clear();
  }

  const active = requestedScenes();
  if (active.length === 0 || typeof window.WebGL2RenderingContext !== "function") {
    stop();
  } else if (session) {
    session.sync(active);
  } else if (!pending) {
    const attempt = lifetime.child();
    pending = attempt;
    void attempt
      .settle(() => import("./optical-preview"))
      .then(({ createOpticalSession }) => {
        session = createOpticalSession(attempt);
        session.sync(requestedScenes());
      })
      .catch((error: unknown) => {
        if (isDisposedError(error)) return;
        const requested = requestedScenes();
        stop();
        for (const target of requested) {
          target.setStatus("Optical rendering could not start. CSS Glass is active.");
        }
      });
  }
  for (const target of scenes) describe(target);
}

export function registerOpticalScene(target: SceneOptions, scope: Scope) {
  scenes.add(target);
  visibility?.observe(target.surface);
  scope.listen(target.image, "load", update);
  scope.listen(target.image, "error", update);
  scope.onDispose(() => {
    scenes.delete(target);
    visible.delete(target.surface);
    visibility?.unobserve(target.surface);
    update();
  });
  return () => {
    target.source.toggleAttribute("data-backdrop-source", target.appearance() === "optical");
    update();
  };
}

for (const query of [MEDIA.reducedTransparency, MEDIA.moreContrast, MEDIA.forcedColors]) {
  lifetime.listen(matchMedia(query), "change", update);
}
const preferences = lifetime.track(new MutationObserver(update));
preferences.observe(document.documentElement, { attributeFilter: ["data-transparency"] });
lifetime.onDispose(() => visibility?.disconnect());

lifetime.listen(window, "pagehide", (event) => {
  paused = true;
  stop();
  if (!(event as PageTransitionEvent).persisted) lifetime.dispose();
});
lifetime.listen(window, "pageshow", () => {
  paused = false;
  update();
});
