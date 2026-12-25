import type { Scope } from "@abgin/core/lifecycle";
import surfaces from "@abgin/css/surfaces.json";
import type { SurfaceManifest } from "@abgin/glass";
import { createGlassLoader } from "@abgin/glass/loader";
import { createWebGLDescriptor } from "@abgin/glass/webgl";

/** The engine that bends the photo at the edge of the glass. Without a graphics card the plain CSS glass stays. */
export function startGlass(scope: Scope) {
  const allowSoftware = new URLSearchParams(location.search).get("renderer") === "software";
  const loader = createGlassLoader({
    surfaces: (surfaces as SurfaceManifest).surfaces,
    backends: [createWebGLDescriptor({ allowSoftware })],
  });
  scope.onDispose(() => loader.close());
}
