// The keyboard types the command of the way you picked. Copy, or the Enter key, copies it.
import { all, calm, find, onSeen } from "./page";

/** Characters that sit on another key, most of them with Shift. */
const shared: Readonly<Record<string, string>> = {
  "@": "2",
  '"': "'",
  "<": ",",
  ">": ".",
  _: "-",
  ":": ";",
  "\n": "enter",
};

export function install(section: HTMLElement) {
  const code = find(section, "[data-command-text]");
  const note = find(section, "[data-note-text]");
  const label = find(section, "[data-copy-label]");
  const ways = all<HTMLInputElement>(section, "[name=install-way]");
  const keys = new Map(all(section, "[data-key]").map((key) => [key.dataset["key"], key]));
  const enter = keys.get("enter");

  let command = ways.find(({ checked }) => checked)?.dataset["command"] ?? "";
  let run = 0;
  let played = false;

  function hold(key: HTMLElement | undefined, time: number) {
    key?.setAttribute("data-down", "");
    setTimeout(() => key?.removeAttribute("data-down"), time);
  }
  function press(character: string) {
    hold(keys.get(shared[character] ?? character.toLowerCase()), 120);
    if (character in shared && character !== "\n") hold(keys.get("shift"), 120);
  }
  function type() {
    const id = ++run;
    if (calm.matches) {
      code.textContent = command;
      return;
    }
    code.textContent = "";
    let typed = 0;
    const step = () => {
      const character = command[typed++];
      if (id !== run || character === undefined) return;
      code.textContent = command.slice(0, typed);
      press(character);
      // A hand is never quite even, and it rests between words and lines.
      const rest = character === "\n" ? 260 : character === " " ? 85 : 38 + ((typed * 37) % 34);
      setTimeout(step, rest);
    };
    setTimeout(step, 260);
  }
  async function copy() {
    run++;
    code.textContent = command;
    hold(enter, 220);
    try {
      await navigator.clipboard.writeText(command);
      label.textContent = "Copied";
    } catch {
      // The browser said no, so select it for them.
      getSelection()?.selectAllChildren(code);
      label.textContent = "Selected";
    }
    setTimeout(() => (label.textContent = "Copy"), 2200);
  }

  for (const way of ways) {
    way.addEventListener("change", () => {
      command = way.dataset["command"] ?? "";
      note.textContent = way.dataset["note"] ?? "";
      label.textContent = "Copy";
      played = true;
      type();
    });
  }
  find(section, "[data-copy]").addEventListener("click", () => void copy());
  enter?.addEventListener("click", () => void copy());
  onSeen(
    find(section, ".install-board"),
    (seen) => {
      if (!seen || played) return;
      played = true;
      type();
    },
    { share: 0.3 },
  );
}
