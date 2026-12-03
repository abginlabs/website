import { createScope } from "@abgin/core/lifecycle";
import { mountClipboard } from "@abgin/ui/clipboard";
import { drawIcons } from "./icons.ts";

drawIcons();

const scope = createScope();
const source = document.querySelector<HTMLElement>("#canonical-source")!;
const annotation = document.querySelector<HTMLElement>("#annotated-source")!;
const display = document.querySelector<HTMLElement>("#annotated-lines")!;
const copyControls = document.querySelector<HTMLElement>("#copy-controls")!;

function line(text: string, marker?: "added" | "removed") {
  const span = document.createElement("span");
  span.classList.add("code-line");
  if (marker) span.classList.add("code-line-" + marker);
  span.textContent = text;
  return span;
}

const sourceLines = source.textContent!.split("\n");
for (const [index, text] of sourceLines.entries()) {
  const changed = text === '  appearance: "glass",';
  if (changed) display.append(line('  appearance: "standard",', "removed"), "\n");
  if (text || index < sourceLines.length - 1) display.append(line(text, changed ? "added" : undefined));
  if (index < sourceLines.length - 1) display.append("\n");
}

mountClipboard(document, scope);
annotation.hidden = false;
copyControls.hidden = false;
window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
