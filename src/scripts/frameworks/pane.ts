import { all, calm, clamp, find } from "../home/page";

/** How far one press of an arrow key moves the glass, in pixels. */
const step = 24;

/** The pane of glass: it is dragged, it moves with the arrow keys, or it covers everything. */
export function pane(section: HTMLElement) {
  const stage = find(section, "[data-stage]");
  const hold = find(section, "[data-hold]");
  const grip = find(section, "[data-grip]");
  const whole = find<HTMLButtonElement>(section, "[data-whole]");
  /** Where it lies, as a share of the way it has, so that it stays there when the window changes. */
  let [x, y] = [0.5, 0.16];
  let held: { x: number; y: number } | undefined;

  const room = () =>
    [stage.clientWidth - hold.offsetWidth, stage.clientHeight - hold.offsetHeight] as const;
  function place() {
    if (stage.hasAttribute("data-covered")) return;
    const [width, height] = room();
    stage.style.setProperty("--x", `${Math.round(x * width)}px`);
    stage.style.setProperty("--y", `${Math.round(y * height)}px`);
  }
  function move(right: number, down: number) {
    const [width, height] = room();
    if (width > 0) x = clamp(x + right / width);
    if (height > 0) y = clamp(y + down / height);
    place();
  }
  function cover(on: boolean) {
    stage.toggleAttribute("data-covered", on);
    whole.setAttribute("aria-pressed", String(on));
    whole.textContent = on ? "Lift the glass again" : "Cover the whole page";
    if (calm.matches) place();
  }

  hold.addEventListener("pointerdown", (event) => {
    const { target, pointerType, pointerId, clientX, clientY } = event;
    const onGrip = grip.contains(target as Node);
    if (stage.hasAttribute("data-covered")) return;
    // A finger beside the grip scrolls the page, and what can be used stays usable.
    if (!onGrip && (pointerType !== "mouse" || (target as Element).closest("label, button")))
      return;
    held = { x: clientX, y: clientY };
    hold.setPointerCapture(pointerId);
    stage.toggleAttribute("data-held", true);
  });
  hold.addEventListener("pointermove", ({ clientX, clientY }) => {
    if (!held) return;
    move(clientX - held.x, clientY - held.y);
    held = { x: clientX, y: clientY };
  });
  const drop = () => {
    held = undefined;
    stage.removeAttribute("data-held");
  };
  hold.addEventListener("pointerup", drop);
  hold.addEventListener("pointercancel", drop);
  grip.addEventListener("keydown", (event) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ];
    if (!way) return;
    event.preventDefault();
    move((way[0] ?? 0) * step, (way[1] ?? 0) * step);
  });
  whole.addEventListener("click", () => cover(!stage.hasAttribute("data-covered")));

  // The page behind the glass is the same page, so it shows the same values.
  const raw = find(section, "[data-raw]");
  for (const field of all<HTMLInputElement>(hold, "[data-same]")) {
    field.addEventListener("input", () => {
      const same = find<HTMLInputElement>(raw, `[data-same="${field.dataset["same"] ?? ""}"]`);
      if (field.type === "checkbox") same.checked = field.checked;
      else same.value = field.value;
    });
  }
  // At first it ends between two rows, so both pages can be read.
  const end =
    find(raw, "[data-end]").getBoundingClientRect().top - stage.getBoundingClientRect().top;
  const [, height] = room();
  if (height > 0) y = clamp((end - 4 - hold.offsetHeight) / height);
  new ResizeObserver(place).observe(stage);
  // While the glass gets smaller again, it doesn't know its place yet.
  hold.addEventListener("transitionend", ({ target }) => {
    if (target === hold) place();
  });
}
