// Brings the home page to life, section by section. What you see first starts first; a section with a heavy picture
// loads its script when you come near it.
import { controls } from "./controls";
import { hall } from "./hall";
import { looks } from "./looks";
import { styles } from "./styles";
import { themes } from "./themes";
import { lights } from "./lights";
import { pieces } from "./pieces";
import { size } from "./size";
import { desktops } from "./desktops";
import { pour } from "./pour";
import { install } from "./install";
import { sponsors } from "./sponsors";
import { onSeen } from "./page";

type Section = (section: HTMLElement, page: HTMLElement) => void;

const page = document.querySelector<HTMLElement>(".home");

/** One broken section must not stop the ones after it. */
function run(name: string, start: Section) {
  const section = page?.querySelector<HTMLElement>(`[data-${name}]`);
  if (!page || !section) return;
  try {
    start(section, page);
  } catch (error) {
    console.error(`The ${name} section did not start:`, error);
  }
}
/** Loads a section's script when it is about two screens away. */
function near(name: string, load: () => Promise<Section>) {
  const section = page?.querySelector<HTMLElement>(`[data-${name}]`);
  if (!section) return;
  let asked = false;
  onSeen(
    section,
    (seen) => {
      if (!seen || asked) return;
      asked = true;
      load().then(
        (start) => run(name, start),
        (error: unknown) => console.error(`The ${name} section did not load:`, error),
      );
    },
    { margin: "200% 0px" },
  );
}

if (page) {
  run("hall", hall);
  controls(page);
  run("looks", looks);
  run("styles", styles);
  run("themes", themes);
  run("lights", lights);
  run("pieces-room", pieces);
  run("size", size);
  run("compare", desktops);
  run("moulds", pour);
  run("install", install);
  run("sponsors", sponsors);
  near("color", async () => (await import("./one-color")).oneColor);
  near("glass", async () => (await import("./glass")).glass);
  near("year", async () => (await import("./year")).year);
  near("abgineh", async () => (await import("./pool")).pool);
}
