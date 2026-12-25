import type { Scope } from "@abgin/core/lifecycle";
import { templatePictures } from "../../lib/docs/templates";
import { isDark, onLook } from "./looks";

/** The pictures of the templates wear the chosen style too. */
export function mountTemplates(pictures: Iterable<HTMLImageElement>, scope: Scope) {
  const all = [...pictures];
  const show = () => {
    const look = `${window.abginDocs.look.style}-${isDark() ? "dark" : "light"}`;
    for (const picture of all) {
      const source = templatePictures[`${picture.dataset["template"]}-${look}`];
      if (source && picture.getAttribute("src") !== source) picture.src = source;
    }
  };
  onLook(scope, show);
  show();
}
