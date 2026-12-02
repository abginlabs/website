import type { Scope } from "@abgin/core/lifecycle";
import surfaces from "@abgin/css/surfaces.json";
import type { SurfaceManifest } from "@abgin/glass";
import { createGlassLoader } from "@abgin/glass/loader";
import { createWebGLDescriptor } from "@abgin/glass/webgl";

export type OpticalScene = HTMLElement & { inspectOptical?: () => OpticalInspection };
export interface OpticalTarget {
  scene: OpticalScene;
  surface: HTMLElement;
  setStatus: (message: string) => void;
}

type OpticalInspection = ReturnType<ReturnType<typeof createOpticalSession>["read"]>;
const surfaceClass = "site-optical-active";

export function createOpticalSession(scope: Scope) {
  const navbar = (surfaces as SurfaceManifest).surfaces.find(
    (entry) => entry.selector === ".navbar",
  );
  if (!navbar) throw new Error("The Abgin surface manifest is missing Navbar.");

  const allowSoftware = new URLSearchParams(location.search).get("renderer") === "software";
  const backend = createWebGLDescriptor({ allowSoftware });
  const targets = new Map<OpticalTarget, MutationObserver>();
  const loader = createGlassLoader({
    surfaces: [{ ...navbar, selector: `.${surfaceClass}` }],
    backends: [backend],
    demand: () => targets.size > 0 && backend.supported(),
    onError: () => {
      for (const { setStatus } of targets.keys()) {
        setStatus("Optical rendering could not start. CSS Glass is active.");
      }
    },
  });

  function read({ scene, surface }: OpticalTarget) {
    const controller = loader.controller;
    const inspection = controller?.inspect(surface);
    const source = controller?.sources().find((candidate) => scene.contains(candidate.element));
    return {
      supported: backend.supported(),
      loader: loader.state,
      surface: inspection && {
        path: inspection.path,
        reason: inspection.pathReason,
        classification: inspection.classification,
        material: inspection.materialActive,
        scroll: inspection.scroll,
      },
      source: source && {
        state: source.state,
        reason: source.reason,
        width: source.width,
        height: source.height,
        url: source.url,
      },
      stats: controller?.stats(),
    };
  }

  function updateStatus(target: OpticalTarget) {
    const { setStatus } = target;
    const info = read(target);
    if (info.surface?.path === "layer") {
      setStatus("Optical Glass is active through WebGL 2.");
    } else if (!info.supported || info.stats?.backend.state === "failed") {
      setStatus("WebGL 2 is unavailable. CSS Glass is active.");
    } else {
      setStatus("CSS Glass is active while the surface is ineligible for optical rendering.");
    }
  }

  function detach(target: OpticalTarget, observer: MutationObserver) {
    observer.disconnect();
    target.surface.classList.remove(surfaceClass);
    delete target.scene.inspectOptical;
    targets.delete(target);
  }

  let statusTimeout: number | undefined;
  scope.onDispose(() => {
    window.clearTimeout(statusTimeout);
    for (const [target, observer] of targets) detach(target, observer);
    loader.close();
  });

  function sync(active: readonly OpticalTarget[]) {
    for (const [target, observer] of targets) {
      if (!active.includes(target)) detach(target, observer);
    }
    for (const target of active) {
      if (targets.has(target)) continue;
      const observer = new MutationObserver(() => updateStatus(target));
      observer.observe(target.surface, { childList: true });
      targets.set(target, observer);
      target.scene.inspectOptical = () => read(target);
      target.surface.classList.add(surfaceClass);
    }

    void loader.update().then(() => {
      if (scope.disposed) return;
      for (const target of targets.keys()) updateStatus(target);
      // A failed backend adds no layer mutation. Read its settled state once.
      window.clearTimeout(statusTimeout);
      statusTimeout = window.setTimeout(() => {
        for (const target of targets.keys()) updateStatus(target);
      }, 1600);
    });
  }

  return { read, sync };
}
