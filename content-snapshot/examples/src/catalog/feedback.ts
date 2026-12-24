import { createScope } from "@abgin/core/lifecycle";
import { meter } from "@abgin/ui/meter";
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
const people = document.querySelector<HTMLUListElement>("#people")!;
const peopleStatus = document.querySelector<HTMLElement>("#people-status")!;
const loadPeople = document.querySelector<HTMLButtonElement>("#load-people")!;
const placeholders = people.innerHTML;
const REVIEWERS = [
  { name: "Mina Rahimi", role: "Design", initials: "MR", color: "avatar-primary" },
  { name: "Arash Karimi", role: "Engineering", initials: "AK", color: "avatar-success" },
  { name: "Sara Nouri", role: "Writing", initials: "SN", color: "avatar-accent" },
];
let timer: number | undefined;
let peopleTimer: number | undefined;

/** Shows the placeholders, then the reviewers a moment later, as if they came from a server. */
function showReviewers() {
  window.clearTimeout(peopleTimer);
  people.innerHTML = placeholders;
  people.setAttribute("aria-busy", "true");
  peopleStatus.textContent = "Loading reviewers…";
  peopleTimer = window.setTimeout(() => {
    people.replaceChildren(
      ...REVIEWERS.map(({ name, role, initials, color }) => {
        const item = document.createElement("li");
        const avatar = document.createElement("span");
        avatar.className = `avatar ${color}`;
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = initials;
        const text = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = name;
        text.append(strong, document.createElement("br"), role);
        item.append(avatar, text);
        return item;
      }),
    );
    people.setAttribute("aria-busy", "false");
    peopleStatus.textContent = "Three reviewers loaded.";
  }, 1500);
}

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

// Storage: both meters follow the same number. The ring needs @abgin/ui/meter in browsers that can't read its value in
// CSS yet. The bar finds its own region from low and high; the ring takes the same color from a class.
const ring = document.querySelector<HTMLMeterElement>("#storage-ring")!;
const storage = document.querySelector<HTMLMeterElement>("#storage")!;
const storageText = document.querySelector<HTMLElement>("#storage-text")!;
meter.mount(ring);
scope.onDispose(() => meter.unmount(ring));
function useStorage(gigabytes: number): void {
  const used = Math.round(Math.min(10, Math.max(0, gigabytes)) * 10) / 10;
  ring.value = used;
  ring.classList.toggle("meter-warning", used > storage.low && used <= storage.high);
  ring.classList.toggle("meter-error", used > storage.high);
  storage.value = used;
  storageText.textContent = `${used.toFixed(1)} GB of 10 GB used`;
}
scope.listen(document.querySelector("#storage-free")!, "click", () => useStorage(storage.value - 3.4));
scope.listen(document.querySelector("#storage-add")!, "click", () => useStorage(storage.value + 1.2));

scope.listen(knownTotal, "click", () => runTask(true));
scope.listen(unknownTotal, "click", () => runTask(false));
scope.listen(showNotice, "click", showCompletionNotice);
scope.listen(loadPeople, "click", showReviewers);
scope.onDispose(() => {
  window.clearInterval(timer);
  window.clearTimeout(peopleTimer);
});
showReviewers();
window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
