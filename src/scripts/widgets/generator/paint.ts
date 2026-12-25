// The ground of the widget. One wheel holds all of its colors: each one is a puck, and the scale and the numbers belong
// to the puck in hand. What only one kind of ground has stands beside the wheel.
import { inks } from "../../../lib/widgets/generator";
import { all, chosen, find, press } from "../../themes/generator/dom";
import { code, read, type Oklch } from "./color";
import { h } from "./dom";
import {
  act,
  color,
  gradient,
  gradientText,
  ground,
  modeOf,
  number,
  picture,
  put,
  putGradient,
  putPicture,
  READY,
  retone,
  setGround,
  style,
  tone,
  turn,
  usePicture,
  type Ground,
} from "./dress";
import { pictureChooser } from "./fields";
import { SAMPLES, urlOf } from "./pictures";
import { S, setPage } from "./store";

type Part = "l" | "c" | "h";
const PARTS: Record<Part, { most: number; step: number; show(value: number): string }> = {
  l: { most: 100, step: 1, show: (value) => String(Math.round(value)) },
  c: { most: 0.4, step: 0.005, show: (value) => value.toFixed(3).slice(1) },
  h: { most: 360, step: 1, show: (value) => String(Math.round(value) % 360) },
};
/** How strong a color is at the rim of the wheel. */
const RIM = 0.26;
const FALLBACK: Oklch = { l: 0.52, c: 0.18, h: 262, alpha: 1 };
const between = (value: number, most: number) => Math.min(most, Math.max(0, value));
const around = (degrees: number) => ((degrees % 360) + 360) % 360;

export function mountPaint() {
  const module = find(".module-paint");
  const wheel = find("#paint-wheel");
  const disc = find("#pucks");
  const strip = find("#strip");
  const film = find("#film");
  const inputs = all<HTMLInputElement>("[data-part]", wheel);
  /** Which puck the scale and the numbers belong to. */
  let hand = 0;
  /** Gray has no hue of its own, so the wheel remembers the last one. */
  let lastHue = FALLBACK.h;

  // ---- The colors of the ground, whatever it is ----

  const seen = () =>
    read(color(), document.querySelector("#stage .widget") ?? undefined) ?? FALLBACK;
  const turnOf = () => number(style("--ab-widget-turn")) ?? 50;
  function colors(): Oklch[] {
    switch (ground()) {
      case "sweep":
      case "glow":
        return [seen(), { ...seen(), h: around(seen().h + turnOf()) }];
      case "gradient":
        return (gradient()?.stops ?? []).map((stop) => read(stop.color) ?? FALLBACK);
      case "picture":
        return [tone()];
      default:
        return [seen()];
    }
  }
  function paint(index: number, next: Oklch) {
    act(`paint ${index}`, () => {
      const kind = ground();
      const made = gradient();
      if (kind === "gradient" && made) {
        const stop = made.stops[index];
        if (stop) stop.color = code(next);
        putGradient(made);
      } else if (kind === "picture") retone(next);
      else if (index === 1) {
        const by = ((next.h - seen().h + 540) % 360) - 180;
        put("--ab-widget-turn", String(Math.round(by)));
      } else {
        put("--ab-widget-color", code(next));
        S.widget.removeAttribute("data-sky");
      }
    });
  }
  const inHand = () => {
    const now = colors()[hand] ?? FALLBACK;
    return now.c < 0.002 ? { ...now, h: lastHue } : now;
  };

  // ---- Showing it ----

  function showWheel() {
    const now = colors();
    hand = Math.min(hand, Math.max(0, now.length - 1));
    const held = inHand();
    if (held.c >= 0.002) lastHue = held.h;
    const set = (name: string, value: string | number) => {
      wheel.style.setProperty(name, String(value));
    };
    set("--color", code({ ...held, alpha: 1 }));
    set("--light", held.l.toFixed(4));
    set("--shown", Math.min(0.94, Math.max(0.3, held.l)));
    set("--rim", RIM);
    while (disc.childElementCount > now.length) disc.lastElementChild?.remove();
    while (disc.childElementCount < now.length) disc.append(h("span", { class: "wheel-puck" }));
    now.forEach((one, index) => {
      const puck = disc.children[index] as HTMLElement;
      const reach = Math.min(1, one.c / RIM);
      const angle = ((index === hand ? held.h : one.h) * Math.PI) / 180;
      puck.style.setProperty("--x", (Math.cos(angle) * reach).toFixed(4));
      puck.style.setProperty("--y", (Math.sin(angle) * reach).toFixed(4));
      puck.style.setProperty("--color", code({ ...one, alpha: 1 }));
      puck.toggleAttribute("data-hand", index === hand);
    });
    for (const input of inputs) {
      const part = input.dataset["part"] as Part;
      const value = part === "l" ? held.l * 100 : held[part];
      if (document.activeElement !== input) input.value = PARTS[part].show(value);
      input.setAttribute("aria-valuenow", String(Number(value.toFixed(3))));
    }
  }
  function fader(name: string, value: number, says: string) {
    const input = find<HTMLInputElement>(`[data-paint="${name}"]`, module);
    if (Number(input.value) !== value) input.value = String(value);
    const output = input.parentElement?.querySelector("output");
    if (output) output.textContent = says;
  }
  function show() {
    const kind = ground();
    module.dataset["ground"] = kind;
    press("ground", kind, module);
    for (const side of all("[data-for]", module))
      side.hidden = !(side.dataset["for"] ?? "").split(" ").includes(kind);
    wheel.toggleAttribute("data-off", kind === "page" || kind === "theme");
    wheel.inert = kind === "page" || kind === "theme";
    showWheel();

    const now = code({ ...(colors()[0] ?? FALLBACK), alpha: 1 });
    for (const ink of all("[data-ink]", module))
      ink.setAttribute("aria-pressed", String(ink.dataset["ink"] === now));
    const by = turnOf();
    fader("turn", by, `${by > 0 ? "+" : ""}${Math.round(by)}°`);

    const made = gradient();
    if (made) {
      press("blend", made.how, module);
      fader("angle", made.angle, `${made.angle}°`);
      find('[data-paint="angle"]', module).toggleAttribute("disabled", made.how === "radial");
      strip.style.setProperty("--strip", gradientText({ ...made, how: "linear", angle: 90 }));
      const last = made.stops.length - 1;
      strip.replaceChildren(
        ...made.stops.map((stop, index) =>
          h("button", {
            type: "button",
            class: "strip-stop",
            style: `--at: ${stop.at ?? (index / last) * 100}%; --ink: ${stop.color}`,
            "aria-label": `Color ${index + 1} of the gradient`,
            "aria-pressed": String(index === hand),
            on: {
              click: () => {
                hand = index;
                show();
              },
            },
          }),
        ),
      );
    }

    const photo = picture();
    if (photo) {
      const dark = tone().l > 0.62;
      press("words", dark ? "dark" : "light", module);
      fader("shade", Math.round(photo.shade * 100), `${Math.round(photo.shade * 100)}%`);
      for (const one of all("[data-photo]", film))
        one.setAttribute("aria-pressed", String(one.dataset["photo"] === photo.name));
    }

    const worn = (S.widget.getAttribute("data-theme") ?? "").replace(/-(light|dark)$/, "");
    const theme =
      kind === "theme" ? (worn === "light" || worn === "dark" ? "" : worn) : S.page.theme;
    for (const key of all("[data-wears]", module))
      key.setAttribute("aria-pressed", String(key.dataset["wears"] === theme));
  }

  // ---- With a pointer ----

  const dial = find(".wheel-dial", wheel);
  function hold(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    const box = dial.getBoundingClientRect();
    const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    const onDisc = (event.target as Element).closest(".wheel-disc");
    const radius = onDisc ? disc.getBoundingClientRect().width * 0.42 : 0;
    if (onDisc) {
      // The nearest puck comes along.
      const far = [...disc.children].map((puck) => {
        const at = puck.getBoundingClientRect();
        return Math.hypot(
          at.left + at.width / 2 - event.clientX,
          at.top + at.height / 2 - event.clientY,
        );
      });
      hand = far.indexOf(Math.min(...far));
    }
    const first = inHand();
    dial.setPointerCapture(event.pointerId);
    wheel.dataset["held"] = "";
    const move = ({ clientX, clientY, shiftKey }: PointerEvent) => {
      const x = clientX - middle.x;
      const y = clientY - middle.y;
      const angle = (Math.atan2(y, x) * 180) / Math.PI;
      if (onDisc) {
        const hue = around(angle);
        lastHue = hue;
        const strength = Math.min(1, Math.hypot(x, y) / radius) * RIM;
        paint(hand, { ...first, h: hue, c: shiftKey ? first.c : strength });
      } else {
        // The scale runs from 0 at the lower left, over the top, to 100 at the lower right.
        const by = ((angle + 90 + 540) % 360) - 180;
        paint(hand, { ...first, l: between((by + 140) / 280, 1) });
      }
    };
    const end = () => {
      for (const [type, run] of [
        ["pointermove", move],
        ["pointerup", end],
        ["pointercancel", end],
      ] as const)
        dial.removeEventListener(type, run as (event: PointerEvent) => void);
      delete wheel.dataset["held"];
    };
    dial.addEventListener("pointermove", move);
    dial.addEventListener("pointerup", end);
    dial.addEventListener("pointercancel", end);
    move(event);
  }
  dial.addEventListener("pointerdown", hold);

  // ---- With the keyboard ----

  const withPart = (from: Oklch, part: Part, value: number): Oklch => {
    if (part === "h") return { ...from, h: around(value) };
    const kept = between(value, PARTS[part].most);
    return part === "l" ? { ...from, l: kept / 100 } : { ...from, c: kept };
  };
  for (const input of inputs) {
    const part = input.dataset["part"] as Part;
    const { step } = PARTS[part];
    const write = (next: Oklch) => {
      if (part === "h") lastHue = next.h;
      paint(hand, next);
      const now = inHand();
      input.value = PARTS[part].show(part === "l" ? now.l * 100 : now[part]);
    };
    input.addEventListener("focus", () => {
      input.select();
    });
    input.addEventListener("keydown", (event) => {
      const by = { ArrowUp: step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[
        event.key
      ];
      if (event.key === "Enter") input.dispatchEvent(new Event("change"));
      if (by === undefined) return;
      event.preventDefault();
      const now = inHand();
      write(withPart(now, part, (part === "l" ? now.l * 100 : now[part]) + by));
      input.select();
    });
    input.addEventListener("change", () => {
      // A whole color, pasted into one of its numbers, is a color.
      const whole = /[a-z#]/i.test(input.value) ? read(input.value) : null;
      const value = Number(input.value.replace(",", ".").replace(/[%°]/, ""));
      if (whole) write(whole);
      else if (input.value.trim() && Number.isFinite(value)) write(withPart(inHand(), part, value));
    });
    input.addEventListener("blur", showWheel);
  }

  // ---- Beside the wheel ----

  find("#blends").append(
    ...Object.entries(READY).map(([name, made]) =>
      h("button", {
        type: "button",
        class: "ink",
        style: `--ink: ${gradientText(made)}`,
        "aria-label": name,
        title: name,
        on: {
          click: () => {
            hand = 0;
            turn(() => {
              putGradient(structuredClone(made));
            });
          },
        },
      }),
    ),
  );
  const take = (name: string) => {
    turn(() => {
      usePicture(name);
    });
  };
  const frame = (name: string, src: string) =>
    h(
      "button",
      {
        type: "button",
        "data-photo": name,
        "aria-label": `Use ${name}`,
        on: {
          click: () => {
            take(name);
          },
        },
      },
      h("img", { src, alt: "" }),
    );
  const chooser = pictureChooser("Choose a picture of yours", "", (name) => {
    // One of yours takes the last frame of the film.
    film.querySelector("[data-own]")?.remove();
    const own = frame(name, urlOf(name));
    own.dataset["own"] = "";
    chooser.before(own);
    take(name);
  });
  film.append(...Object.entries(SAMPLES).map(([name, src]) => frame(name, src)), chooser);

  module.addEventListener("click", ({ target }) => {
    const { ink, wears } = (target as Element).closest<HTMLElement>("button")?.dataset ?? {};
    const picked = inks.find(([, value]) => value === ink);
    if (picked)
      act("ink", () => {
        put("--ab-widget-color", picked[1]);
        S.widget.removeAttribute("data-sky");
      });
    if (wears === undefined) return;
    if (ground() === "page") setPage({ theme: wears });
    else
      turn(() => {
        S.widget.setAttribute("data-theme", wears ? `${wears}-${modeOf()}` : modeOf());
      });
  });
  module.addEventListener("input", ({ target }) => {
    const { dataset, value } = target as HTMLInputElement;
    const amount = Number(value);
    const made = gradient();
    const photo = picture();
    if (dataset["paint"] === "turn")
      act("turn", () => {
        put("--ab-widget-turn", String(amount));
      });
    else if (dataset["paint"] === "angle" && made)
      act("angle", () => {
        putGradient({ ...made, angle: amount });
      });
    else if (dataset["paint"] === "shade" && photo)
      act("shade", () => {
        putPicture({ ...photo, shade: amount / 100 }, tone());
      });
  });
  module.addEventListener("change", ({ target }) => {
    const { name } = target as HTMLInputElement;
    const made = gradient();
    if (name === "ground") {
      hand = 0;
      setGround(chosen("ground") as Ground);
    } else if (name === "blend" && made)
      turn(() => {
        putGradient({ ...made, how: chosen("blend") });
      });
    else if (name === "words")
      turn(() => {
        retone({ ...tone(), l: chosen("words") === "dark" ? 0.9 : 0.24 });
      });
  });

  return { show };
}
