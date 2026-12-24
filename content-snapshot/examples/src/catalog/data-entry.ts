import { createScope } from "@abgin/core/lifecycle";
import { calendar } from "@abgin/ui/calendar";
import { codeEntry } from "@abgin/ui/code-entry";
import { colorField } from "@abgin/ui/color-field";
import { combobox } from "@abgin/ui/combobox";
import { dataTable } from "@abgin/ui/data-table";
import { dateField } from "@abgin/ui/date-field";
import { fileInput } from "@abgin/ui/file-input";
import { inputGroup } from "@abgin/ui/input-group";
import { knob } from "@abgin/ui/knob";
import { picker } from "@abgin/ui/picker";
import { stepper } from "@abgin/ui/stepper";

const scope = createScope();
const form = document.querySelector<HTMLFormElement>("#review-form")!;
const email = document.querySelector<HTMLInputElement>("#input")!;
const error = document.querySelector<HTMLElement>("#email-error-container")!;
const result = document.querySelector<HTMLElement>("#form-status")!;
const range = document.querySelector<HTMLInputElement>("#range")!;
const length = document.querySelector<HTMLOutputElement>("#review-length")!;
const rows = document.querySelector<HTMLTableElement>("#table")!;
const selected = document.querySelector<HTMLElement>("#selection-status")!;
const reviewers = document.querySelector<HTMLElement>("#stepper")!;
const day = document.querySelector<HTMLElement>("#calendar")!;
const reviewWindow = document.querySelector<HTMLElement>("#date-field")!;
const dayInput = document.querySelector<HTMLInputElement>("#review-day")!;
const dayText = document.querySelector<HTMLOutputElement>("#review-date")!;
const time = document.querySelector<HTMLFieldSetElement>("#picker")!;
const timeText = document.querySelector<HTMLOutputElement>("#review-time")!;
const watchers = document.querySelector<HTMLElement>("#watchers")!;
const people = document.querySelector<HTMLElement>("#combobox")!;
const attachments = document.querySelector<HTMLElement>("#file-input")!;
const addWatcher = document.querySelector<HTMLInputElement>("#add-watcher")!;
const peopleList = document.querySelector<HTMLDataListElement>("#people")!;

stepper.mount(reviewers);
scope.onDispose(() => {
  stepper.unmount(reviewers);
});

const labelColor = document.querySelector<HTMLElement>("#color-field")!;
colorField.mount(labelColor);
scope.onDispose(() => {
  colorField.unmount(labelColor);
});

const site = document.querySelector<HTMLElement>("#input-group")!;
inputGroup.mount(site);
scope.onDispose(() => {
  inputGroup.unmount(site);
});

const strictness = document.querySelector<HTMLElement>("#knob")!;
knob.mount(strictness);
scope.onDispose(() => {
  knob.unmount(strictness);
});

const reports = document.querySelector<HTMLElement>("#data-table")!;
dataTable.mount(reports);
scope.onDispose(() => {
  dataTable.unmount(reports);
});

// The browser supplies the email validity check. This form presents and clears its own message.
form.noValidate = true;
scope.onDispose(() => {
  form.noValidate = false;
});
function showError(invalid: boolean) {
  error.hidden = !invalid;
  email.setAttribute("aria-describedby", invalid ? "email-hint email-error" : "email-hint");
  if (invalid) email.setAttribute("aria-invalid", "true");
  else email.removeAttribute("aria-invalid");
}

scope.listen(form, "submit", (event) => {
  event.preventDefault();
  const invalid = !email.validity.valid;
  showError(invalid);
  result.textContent = invalid ? "" : "Review request recorded for this demonstration.";
  if (invalid) email.focus();
});

// A rating needs no script; this one only says thanks.
const rate = document.querySelector<HTMLFormElement>("#rate-form")!;
const rateStatus = document.querySelector<HTMLElement>("#rate-status")!;
scope.listen(rate, "change", () => {
  const stars = new FormData(rate).get("helpful");
  rateStatus.textContent = stars ? `Thanks! You gave it ${String(stars)} of 5 stars.` : "";
});

// The code is checked as soon as all six digits are in. A wrong one turns the boxes red, they shake, and then they
// empty for another try, as on iPhone.
const codeForm = document.querySelector<HTMLFormElement>("#code-form")!;
const code = document.querySelector<HTMLInputElement>("#code")!;
const codeBoxes = document.querySelector<HTMLElement>("#code-entry")!;
const codeStatus = document.querySelector<HTMLElement>("#code-status")!;
codeEntry.mount(codeBoxes);
scope.onDispose(() => {
  codeEntry.unmount(codeBoxes);
});
scope.listen(code, "input", () => {
  if (!code.value) return;
  code.removeAttribute("aria-invalid");
  codeStatus.textContent = "";
  if (code.validity.valid) codeForm.requestSubmit();
});
scope.listen(codeForm, "submit", (event) => {
  event.preventDefault();
  if (code.value === "123456") {
    codeStatus.textContent = "Confirmed. Welcome back.";
    return;
  }
  code.setAttribute("aria-invalid", "true");
  codeStatus.textContent = "That code didn't work. Check it, or wait for a new one.";
  // Empty the boxes once the shake is over (at once with reduced motion). Typing during the shake stops it.
  Promise.all(codeBoxes.getAnimations().map((animation) => animation.finished)).then(
    () => {
      code.value = "";
      code.dispatchEvent(new Event("input", { bubbles: true }));
    },
    () => undefined,
  );
});

// Removing a watcher moves the focus to the next one, so the keyboard stays in the list.
scope.listen(watchers, "click", (event) => {
  const remove = (event.target as Element).closest(".chip-remove");
  const chip = remove?.closest<HTMLElement>(".chip");
  if (!chip) return;
  const next = chip.nextElementSibling ?? chip.previousElementSibling;
  const name = chip.textContent.trim();
  chip.remove();
  (next?.querySelector<HTMLElement>(".chip-remove") ?? watchers).focus();
  result.textContent = `${name} is no longer watching.`;
  // They can be added again.
  for (const option of peopleList.options) if (option.value === name) option.disabled = false;
});

// The attachments are listed under their zone, each with a button that takes it out.
fileInput.mount(attachments);
scope.onDispose(() => {
  fileInput.unmount(attachments);
});

// Picking a person in the combobox adds them as a watcher. People who watch already are disabled in the list.
combobox.mount(people);
scope.onDispose(() => {
  combobox.unmount(people);
});
const add = (): boolean => {
  const option = [...peopleList.options].find((o) => !o.disabled && o.value === addWatcher.value.trim());
  if (!option) return false;
  const chip = document.createElement("span");
  const remove = document.createElement("button");
  chip.className = "chip";
  chip.setAttribute("role", "listitem");
  remove.type = "button";
  remove.className = "chip-remove";
  remove.setAttribute("aria-label", `Remove ${option.value}`);
  chip.append(option.value, remove);
  watchers.append(chip);
  option.disabled = true;
  addWatcher.value = "";
  result.textContent = `${option.value} is watching now.`;
  return true;
};
scope.listen(addWatcher, "change", add);
// Enter with a whole name adds it, instead of sending the form.
scope.listen(addWatcher, "keydown", (event) => {
  if ((event as KeyboardEvent).key === "Enter" && add()) event.preventDefault();
});

scope.listen(email, "input", () => {
  result.textContent = "";
  if (email.validity.valid) showError(false);
});

calendar.mount(day);
scope.onDispose(() => {
  calendar.unmount(day);
});
// The review window: two dates in one box, and two months to pick them from.
dateField.mount(reviewWindow);
scope.onDispose(() => {
  dateField.unmount(reviewWindow);
});
scope.listen(dayInput, "change", () => {
  const date = dayInput.valueAsDate;
  dayText.value = date
    ? date.toLocaleDateString(undefined, { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" })
    : "";
});

picker.mount(time);
scope.onDispose(() => {
  picker.unmount(time);
});
scope.listen(time, "change", () => {
  const data = new FormData(form);
  timeText.value = `${String(data.get("hour"))}:${String(data.get("minute"))} ${String(data.get("half")).toUpperCase()}`;
});

scope.listen(range, "input", () => {
  length.value = `${range.value} minutes`;
});

scope.listen(rows, "change", (event) => {
  const control = event.target;
  if (!(control instanceof HTMLInputElement) || control.type !== "checkbox") return;
  const row = control.closest("tr")!;
  if (control.checked) row.setAttribute("aria-selected", "true");
  else row.removeAttribute("aria-selected");
  const total = rows.querySelectorAll("input[type=checkbox]:checked").length;
  selected.textContent = `${total} ${total === 1 ? "report" : "reports"} selected`;
});

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
