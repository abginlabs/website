// The frame of the playground: an ordinary page with every Abgin stylesheet and the behaviors, so a component in it acts
// the way it would on your own page. The playground writes the markup into #stage, sets the look on <html>, and adds
// your CSS. The frame tells the playground how tall its content is.

import { createScope } from "@abgin/core/lifecycle";
import { startLook, type LookSwitch } from "@abgin/styles/look";
import { autoInit } from "@abgin/ui/auto";
import { countdown } from "@abgin/ui/countdown";

export interface Stage {
  /** Resolves when the behaviors of what is in the stage are mounted. */
  refresh(): Promise<void>;
  /** Your CSS: what the markup needs, and the tokens you changed. */
  style(css: string): void;
}

const scope = createScope();
const auto = autoInit(scope);
const own = new CSSStyleSheet();
document.adoptedStyleSheets = [...document.adoptedStyleSheets, own];
const backdrop = document.getElementById("backdrop")!;
const content = document.getElementById("stage")!;

// Two scripts autoInit() doesn't start: the look switcher's, which is in @abgin/styles, and the countdown's. A
// countdown with no moment of its own counts to two days and some hours from when the frame opened.
const soon = new Date(Date.now() + ((2 * 24 + 5) * 3600 + 17 * 60 + 42) * 1000).toISOString();
const looks = new Map<HTMLFormElement, LookSwitch>();
function startOthers(): void {
  for (const [form, look] of looks)
    if (!form.isConnected) {
      look.stop();
      looks.delete(form);
    }
  countdown.prune();
  for (const form of content.querySelectorAll<HTMLFormElement>("form.look-switch"))
    if (!looks.has(form)) looks.set(form, startLook(form));
  for (const clock of content.querySelectorAll<HTMLElement>(".countdown")) {
    if (!clock.dataset["countdownTo"]) clock.dataset["countdownTo"] = soon;
    countdown.mount(clock);
  }
}

const stage: Stage = {
  refresh: async () => {
    await auto.ready;
    await auto.refresh(content);
    startOthers();
  },
  style: (css) => own.replaceSync(css),
};
Object.assign(window, { abginStage: stage });

const size = new ResizeObserver(() => {
  const room = getComputedStyle(backdrop);
  const height = Math.ceil(
    content.getBoundingClientRect().height + parseFloat(room.paddingBlockStart) + parseFloat(room.paddingBlockEnd),
  );
  dispatchEvent(new CustomEvent("abgin:stage-size", { detail: height }));
});
size.observe(content);
addEventListener("pagehide", () => {
  size.disconnect();
  scope.dispose();
  countdown.dispose();
  for (const look of looks.values()) look.stop();
});
