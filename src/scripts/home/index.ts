// Brings the home page to life, section by section. What you see first starts first; a section with a heavy picture
// waits for a quiet moment.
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
import { bar } from "./bar";

type Section = (section: HTMLElement, page: HTMLElement) => void | Promise<void>;

const page = document.querySelector<HTMLElement>(".home");

/** One broken section must not stop the ones after it. */
async function run(name: string, start: Section) {
  const section = page?.querySelector<HTMLElement>(`[data-${name}]`);
  if (!page || !section) return;
  try {
    await start(section, page);
  } catch (error) {
    console.error(`The ${name} section did not start:`, error);
  }
}
/** The sections that are started later, from the top of the page to the bottom. */
const later: (() => Promise<void>)[] = [];
/** Starts them one by one while the page has nothing else to do, so nothing heavy is left for when you scroll. */
async function startLater() {
  for (const start of later) {
    await new Promise<void>((go) => {
      // Safari does not say when it has nothing to do.
      if (typeof requestIdleCallback === "function") requestIdleCallback(() => go());
      else setTimeout(go, 1000);
    });
    await start();
  }
}
/** Starts a section with a heavy picture in a quiet moment, or as soon as it is about two screens away. */
function near(name: string, load: () => Promise<Section>) {
  const section = page?.querySelector<HTMLElement>(`[data-${name}]`);
  if (!section) return;
  let started: Promise<void> | undefined;
  const start = () =>
    (started ??= load().then(
      (begin) => run(name, begin),
      (error: unknown) => console.error(`The ${name} section did not load:`, error),
    ));
  later.push(start);
  onSeen(section, (seen) => void (seen && start()), { margin: "200% 0px" });
}

if (page) {
  void run("top", bar);
  void run("hall", hall);
  controls(page);
  void run("looks", looks);
  void run("styles", styles);
  void run("themes", themes);
  void run("lights", lights);
  void run("pieces-room", pieces);
  void run("size", size);
  void run("compare", desktops);
  void run("moulds", pour);
  void run("install", install);
  void run("sponsors", sponsors);
  near("color", async () => (await import("./one-color")).oneColor);
  near("glass", async () => (await import("./glass")).glass);
  near("year", async () => (await import("./year")).year);
  near("abgineh", async () => (await import("./pool")).pool);
  if (document.readyState === "complete") void startLater();
  else addEventListener("load", () => void startLater(), { once: true });
}
