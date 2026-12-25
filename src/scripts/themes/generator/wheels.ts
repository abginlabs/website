// The four color wheels. The disc sets hue and strength, the scale around it lightness, and the numbers below do both
// for the keyboard. A name opens the card of its color, where any code can be typed or pasted.
import { banks, colorOf, dealt, rimOf } from "../../../lib/themes/generator";
import type { Bench } from "./bench";
import { fits, fitTo, formatOklch, parseColor, toOklch, type Oklch } from "./color";
import { all, fill, find, press } from "./dom";

type Part = "l" | "c" | "h";
const parts: Record<
  Part,
  { most: number; step: number; page: number; show(value: number): string }
> = {
  l: { most: 100, step: 1, page: 10, show: (value) => String(Math.round(value)) },
  c: { most: 0.4, step: 0.005, page: 0.02, show: (value) => value.toFixed(3).slice(1) },
  h: { most: 360, step: 1, page: 15, show: (value) => String(Math.round(value) % 360) },
};
const words: Record<Part, string> = { l: "lightness", c: "strength", h: "hue" };
const between = (value: number, most: number) => Math.min(most, Math.max(0, value));

interface EyeDropper {
  open(): Promise<{ sRGBHex: string }>;
}

export function mountWheels(bench: Bench) {
  const wheels = all(".wheel");
  const card = find("#color-card");
  const code = find<HTMLInputElement>("#color-code");
  const note = find("#color-note");
  /** Gray has no hue of its own, so the wheel remembers the last one. */
  const hues = new Map<string, number>();
  let open = "";

  const keyOf = (element: Element) => element.closest<HTMLElement>(".wheel")?.dataset["key"] ?? "";
  function colorAt(key: string): Oklch {
    const color = bench.color(key);
    if (color.c >= 0.0005) hues.set(key, color.h);
    return { ...color, h: hues.get(key) ?? color.h };
  }

  function show(wheel: HTMLElement) {
    const key = wheel.dataset["key"] ?? "";
    const { label = "" } = colorOf(key) ?? {};
    const color = colorAt(key);
    const rim = rimOf(key);
    const reach = Math.min(1, color.c / rim);
    const turn = (color.h * Math.PI) / 180;
    const set = (name: string, value: number | string) =>
      wheel.style.setProperty(name, String(value));
    set("--color", formatOklch(color));
    set("--light", color.l.toFixed(4));
    set("--shown", between(color.l, 0.94) < 0.3 ? 0.3 : between(color.l, 0.94));
    set("--rim", rim);
    set("--x", (Math.cos(turn) * reach).toFixed(4));
    set("--y", (Math.sin(turn) * reach).toFixed(4));

    wheel.setAttribute("aria-label", label);
    // A press on a name is lost when its word is written again while the button is down.
    const name = find(".wheel-name", wheel);
    if (name.textContent !== label) name.textContent = label;
    for (const input of all<HTMLInputElement>("[data-part]", wheel)) {
      const part = input.dataset["part"] as Part;
      const value = part === "l" ? color.l * 100 : color[part];
      fill(input, parts[part].show(value));
      input.setAttribute("aria-label", `${label} ${words[part]}`);
      input.setAttribute("aria-valuenow", String(Number(value.toFixed(3))));
    }

    const lamp = find('[data-do="auto"]', wheel);
    const source = bench.source(key);
    lamp.setAttribute("aria-pressed", String(source !== "set"));
    lamp.setAttribute("aria-label", `${label}: auto`);
    lamp.title = {
      set: "Set by you. Press to let go of it.",
      start: `Comes with ${bench.start.label}. Press to keep it as it is.`,
      auto: "Worked out from the other colors. Press to keep it as it is.",
    }[source];
    const lock = find('[data-do="keep"]', wheel);
    lock.hidden = !dealt.includes(key);
    lock.dataset["keep"] = key;
    lock.setAttribute("aria-pressed", String(bench.kept.has(key)));
    lock.setAttribute("aria-label", `Keep ${label.toLowerCase()} when you shuffle`);
  }

  function showCard() {
    if (!open) return;
    const color = bench.color(open);
    const about = colorOf(open);
    find("#color-card-title").textContent = about?.label ?? "";
    find("#color-card-about").textContent = about?.about ?? "";
    find(".color-card-chip").style.background = formatOklch(color);
    if (document.activeElement !== code) {
      const own = (bench.draft[bench.mode] || {})[open];
      code.value = formatOklch(parseColor(own ?? "") ?? color);
      code.removeAttribute("aria-invalid");
    }
    const beyond = !fits(parseColor(code.value) ?? color);
    note.hidden = !beyond && !bench.moved.includes(open);
    find("span", note).textContent = beyond
      ? "Screens can’t show this color. They show the nearest one."
      : "Words on this color could not be read. The theme shows one close by.";
  }

  function showAll() {
    for (const wheel of wheels) show(wheel);
    showCard();
  }
  bench.onShow(showAll);

  /** Puts another four colors on the wheels. */
  function choose(name: string) {
    const bank = banks.find((one) => one.name === name);
    if (!bank) return;
    wheels.forEach((wheel, index) => {
      wheel.dataset["key"] = bank.colors[index]?.key ?? "";
    });
    press("bank", name);
    showAll();
  }

  // ---- With a pointer ----

  function hold(event: PointerEvent) {
    const dial = event.currentTarget as HTMLElement;
    const wheel = dial.parentElement as HTMLElement;
    const key = keyOf(dial);
    if (event.button !== 0) return;
    event.preventDefault();
    const box = dial.getBoundingClientRect();
    const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    const onDisc = (event.target as Element).closest(".wheel-disc");
    const radius = onDisc ? onDisc.getBoundingClientRect().width * 0.42 : 0;
    const first = colorAt(key);
    dial.setPointerCapture(event.pointerId);

    const move = ({ clientX, clientY, shiftKey }: PointerEvent) => {
      const x = clientX - middle.x;
      const y = clientY - middle.y;
      const angle = (Math.atan2(y, x) * 180) / Math.PI;
      let color: Oklch;
      if (onDisc) {
        const h = (angle + 360) % 360;
        hues.set(key, h);
        const c = Math.min(1, Math.hypot(x, y) / radius) * rimOf(key);
        // With Shift only the hue moves.
        color = { ...first, h, c: shiftKey ? first.c : c };
      } else {
        // The scale runs from 0 at the lower left, over the top, to 100 at the lower right.
        const turn = ((angle + 90 + 540) % 360) - 180;
        color = { ...first, l: between((turn + 140) / 280, 1) };
      }
      wheel.dataset["held"] = "";
      bench.preview(() => bench.paint(key, color));
    };
    const end = () => {
      dial.removeEventListener("pointermove", move);
      dial.removeEventListener("pointerup", end);
      dial.removeEventListener("pointercancel", end);
      delete wheel.dataset["held"];
      bench.keep();
    };
    dial.addEventListener("pointermove", move);
    dial.addEventListener("pointerup", end);
    dial.addEventListener("pointercancel", end);
    move(event);
  }

  /** One turn of a mouse wheel is many events, and one step for undo. */
  let rest: ReturnType<typeof setTimeout> | undefined;
  function roll(event: WheelEvent) {
    event.preventDefault();
    const key = keyOf(event.currentTarget as Element);
    const color = colorAt(key);
    const l = between(color.l - Math.sign(event.deltaY) * 0.01, 1);
    bench.preview(() => bench.paint(key, { ...color, l }));
    clearTimeout(rest);
    rest = setTimeout(() => bench.keep(), 400);
  }

  for (const wheel of wheels) {
    const dial = find(".wheel-dial", wheel);
    dial.addEventListener("pointerdown", hold);
    dial.addEventListener("wheel", roll, { passive: false });
    dial.addEventListener("dblclick", () => {
      const key = keyOf(dial);
      bench.change(() => bench.release(key));
    });
  }

  // ---- With the keyboard ----

  const withPart = (color: Oklch, part: Part, value: number): Oklch => {
    if (part === "h") return { ...color, h: ((value % 360) + 360) % 360 };
    const kept = between(value, parts[part].most);
    return part === "l" ? { ...color, l: kept / 100 } : { ...color, c: kept };
  };
  for (const input of all<HTMLInputElement>("[data-part]")) {
    const part = input.dataset["part"] as Part;
    const { step, page } = parts[part];
    const paint = (color: Oklch) => {
      const key = keyOf(input);
      if (part === "h") hues.set(key, color.h);
      bench.change(() => bench.paint(key, color));
      const now = colorAt(key);
      input.value = parts[part].show(part === "l" ? now.l * 100 : now[part]);
    };
    input.addEventListener("focus", () => input.select());
    input.addEventListener("keydown", (event) => {
      const by = { ArrowUp: step, ArrowDown: -step, PageUp: page, PageDown: -page }[event.key];
      if (event.key === "Enter") input.dispatchEvent(new Event("change"));
      if (by === undefined) return;
      event.preventDefault();
      const color = colorAt(keyOf(input));
      const value = part === "l" ? color.l * 100 : color[part];
      paint(withPart(color, part, value + by));
      input.select();
    });
    input.addEventListener("change", () => {
      const color = colorAt(keyOf(input));
      // A whole color, pasted into one of its numbers, is a color.
      const whole = parseColor(toOklch(input.value) ?? "");
      const value = Number(input.value.replace(",", ".").replace(/[%°]/, ""));
      if (whole) paint(whole);
      else if (input.value.trim() && Number.isFinite(value)) {
        const now = parts[part].show(part === "l" ? color.l * 100 : color[part]);
        if (input.value !== now) paint(withPart(color, part, value));
      }
    });
    input.addEventListener("blur", showAll);
  }

  // ---- The card of a color ----

  card.addEventListener("beforetoggle", (event) => {
    if ((event as ToggleEvent).newState === "open") showCard();
  });
  for (const name of all(".wheel-name"))
    // Before the browser opens the card, so that it has the right color in it.
    name.addEventListener("click", () => (open = keyOf(name)), { capture: true });

  code.addEventListener("input", () => {
    const color = parseColor(toOklch(code.value) ?? "");
    if (!color) return;
    code.removeAttribute("aria-invalid");
    bench.preview(() => bench.paint(open, color));
  });
  code.addEventListener("change", () => {
    const color = parseColor(toOklch(code.value) ?? "");
    if (color) {
      bench.keep();
      code.value = formatOklch(color);
    } else code.setAttribute("aria-invalid", "true");
  });

  const pipette = find('[data-do="pipette"]');
  const Dropper = (window as { EyeDropper?: new () => EyeDropper }).EyeDropper;
  pipette.hidden = !Dropper;

  return {
    choose,
    /** Shows the wheel of a color, wherever it is. */
    reveal(key: string) {
      const bank = banks.find(({ colors }) => colors.some((color) => color.key === key));
      if (!bank) return;
      choose(bank.name);
      const wheel = wheels.find((one) => one.dataset["key"] === key);
      if (!wheel) return;
      for (const one of wheels) delete one.dataset["found"];
      wheel.dataset["found"] = "";
      setTimeout(() => delete wheel.dataset["found"], 1600);
      wheel.scrollIntoView({ block: "nearest", inline: "center" });
      find<HTMLInputElement>('[data-part="l"]', wheel).focus({ preventScroll: true });
    },
    auto(button: HTMLElement) {
      const key = keyOf(button);
      bench.change(() => (bench.source(key) === "set" ? bench.release(key) : bench.fix(key)));
    },
    fit() {
      const color = parseColor(code.value);
      if (!color) return;
      bench.change(() => bench.paint(open, fits(color) ? bench.color(open) : fitTo(color)));
    },
    async pipette() {
      if (!Dropper) return;
      try {
        const { sRGBHex } = await new Dropper().open();
        const color = parseColor(toOklch(sRGBHex) ?? "");
        if (color) bench.change(() => bench.paint(open, color));
      } catch {
        // Escape closes the pipette without a color.
      }
    },
  };
}
