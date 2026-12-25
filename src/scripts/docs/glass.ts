import type { Scope } from "@abgin/core/lifecycle";
import surfaces from "@abgin/css/surfaces.json";
import type { SurfaceManifest } from "@abgin/glass";
import { createGlassLoader } from "@abgin/glass/loader";
import { createWebGLDescriptor } from "@abgin/glass/webgl";

/** The engine while it runs, for the samples that move the glass themselves. */
export let glass: ReturnType<typeof createGlassLoader> | undefined;

/** The engine that bends the photo at the edge of the glass. Without a graphics card the plain CSS glass stays. */
export function startGlass(scope: Scope) {
  const allowSoftware = new URLSearchParams(location.search).get("renderer") === "software";
  const loader = (glass = createGlassLoader({
    surfaces: (surfaces as SurfaceManifest).surfaces,
    backends: [createWebGLDescriptor({ allowSoftware })],
  }));
  scope.onDispose(() => {
    loader.close();
    if (glass === loader) glass = undefined;
  });
}
