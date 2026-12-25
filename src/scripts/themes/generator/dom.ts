/** The one element that fits, or an error that names what is missing from the page. */
export function find<Found extends HTMLElement = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) {
  const found = root.querySelector<Found>(selector);
  if (!found) throw new Error(`The generator has no ${selector}.`);
  return found;
}
export const all = <Found extends HTMLElement = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) => [...root.querySelectorAll<Found>(selector)];

/** Puts the chosen key of a row down, or none. */
export function press(name: string, value: string | undefined, root: ParentNode = document) {
  for (const key of all<HTMLInputElement>(`input[name="${name}"]`, root))
    key.checked = key.value === value;
}
export const chosen = (name: string) =>
  document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? "";

/** Text a visitor types into: it isn't changed under their hands. */
export function fill(input: HTMLInputElement, value: string) {
  if (document.activeElement !== input) input.value = value;
}

/** Whether a key press belongs to a field, so it is no shortcut of the desk. */
export const isTyping = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest(
    'input:not([type="range"], [type="radio"], [type="checkbox"]), textarea, select, [contenteditable]',
  ) !== null;
