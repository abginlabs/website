import type { Scope } from "@abgin/core/lifecycle";
import lake from "../../assets/docs/lake.jpg?url";
import lakeSmall from "../../assets/docs/lake-small.jpg?url";
import magnolia from "../../assets/docs/magnolia.jpg?url";
import magnoliaSmall from "../../assets/docs/magnolia-small.jpg?url";
import { isDark, onLook } from "./looks";

const bare = ":scope > :is(.btn-ghost, .btn-link)";

/** Buttons that are only text have no glass of their own. On a photo they stand together on one pane, as in an app. */
function shareGlass(pieces: HTMLElement) {
  const texts = pieces.querySelectorAll(bare);
  if (!texts.length) return;
  const bar = document.createElement("div");
  bar.className = "toolbar";
  bar.dataset["docsPane"] = "";
  texts[0]?.before(bar);
  bar.append(...texts);
}

function takeApart(pieces: HTMLElement) {
  const bar = pieces.querySelector("[data-docs-pane]");
  bar?.replaceWith(...bar.children);
}

/** Glass needs something behind it. Its samples stand on a photo; the other styles never load one. */
export function mountPhotos(scope: Scope) {
  let engine: Scope | undefined;
  const update = () => {
    let needed = false;
    for (const image of document.querySelectorAll<HTMLImageElement | HTMLVideoElement>(
      "[data-stage-photo]",
    )) {
      const stage = image.closest("docs-stage");
      const glass = stage?.getAttribute("data-style") === "glass";
      const small = image.dataset["stagePhoto"] === "small";
      image.hidden = !glass;
      if (glass) {
        const { light, dark } = image.dataset;
        const source = isDark()
          ? (dark ?? (small ? lakeSmall : lake))
          : (light ?? (small ? magnoliaSmall : magnolia));
        if (image.getAttribute("src") !== source) image.src = source;
        const still = isDark() ? image.dataset["stillDark"] : image.dataset["stillLight"];
        if (still) image.setAttribute("poster", still);
      }
      const pieces = stage?.querySelector<HTMLElement>(".docs-pieces");
      if (!pieces) continue;
      takeApart(pieces);
      if (glass) shareGlass(pieces);
      needed ||= glass;
    }
    if (needed && !engine) {
      const mine = (engine = scope.child());
      void import("./glass").then(({ startGlass }) => {
        if (!mine.disposed) startGlass(mine);
      });
    } else if (!needed) {
      engine?.dispose();
      engine = undefined;
    }
  };
  onLook(scope, update);
  update();
}
