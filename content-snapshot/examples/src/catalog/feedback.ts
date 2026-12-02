import { createScope } from "@abgin/core/lifecycle";
import { createToaster } from "@abgin/ui/toast";

const scope = createScope();
const toaster = createToaster(scope);
const task = document.querySelector<HTMLElement>("#progress")!;
const progress = document.querySelector<HTMLProgressElement>("#task-progress")!;
const spinner = document.querySelector<HTMLElement>("#spinner")!;
const activity = document.querySelector<HTMLElement>("#activity")!;
const result = document.querySelector<HTMLElement>("#task-result")!;
const knownTotal = document.querySelector<HTMLButtonElement>("#known-total")!;
const unknownTotal = document.querySelector<HTMLButtonElement>("#unknown-total")!;
const showNotice = document.querySelector<HTMLButtonElement>("#show-notice")!;
let timer: number | undefined;

function showCompletionNotice() {
  toaster.show({
    color: "success",
    message: "File check complete.",
    duration: Infinity,
    dismissLabel: "Dismiss completion notice",
  });
}

function runTask(determinate: boolean) {
  if (timer !== undefined) return;
  task.setAttribute("aria-busy", "true");
  spinner.hidden = false;
  knownTotal.setAttribute("aria-disabled", "true");
  unknownTotal.setAttribute("aria-disabled", "true");
  activity.textContent = determinate ? "Checking files…" : "Looking for files…";
  result.textContent = determinate ? "File check started." : "File scan started.";
  if (determinate) progress.value = 0;
  else progress.removeAttribute("value");

  let step = 0;
  timer = window.setInterval(() => {
    step += 1;
    if (determinate) progress.value = step;
    if (step === 4) {
      window.clearInterval(timer);
      timer = undefined;
      progress.value = progress.max;
      task.setAttribute("aria-busy", "false");
      spinner.hidden = true;
      knownTotal.removeAttribute("aria-disabled");
      unknownTotal.removeAttribute("aria-disabled");
      result.textContent = determinate ? "Four files checked." : "File scan complete.";
    }
  }, 450);
}

scope.listen(knownTotal, "click", () => runTask(true));
scope.listen(unknownTotal, "click", () => runTask(false));
scope.listen(showNotice, "click", showCompletionNotice);
scope.onDispose(() => window.clearInterval(timer));
window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
