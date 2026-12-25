// The dial: a frame as wide and high as the window, brushed metal, and three hands on the clock of the device.
import { hourTone, isDark } from "./hour";

const TURN = 2 * Math.PI;
const LENGTH = { hour: 43_200_000, minute: 3_600_000, second: 60_000 } as const;
type Hand = keyof typeof LENGTH;
type Point = readonly [x: number, y: number];

export function dial(section: HTMLElement) {
  const find = <T extends Element = HTMLElement>(name: string) =>
    section.querySelector(`[data-dial-${name}]`) as T;
  const middle = find("hands");
  const sheen = find("sheen");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // ---- The frame: a railway for the minutes and a baton for each hour, all pointing at the hands ----
  const frame = find<SVGSVGElement>("frame");
  function drawFrame() {
    const box = section.getBoundingClientRect();
    const hands = middle.getBoundingClientRect();
    const [x, y] = [
      hands.left + hands.width / 2 - box.left,
      hands.top + hands.height / 2 - box.top,
    ];
    section.style.setProperty("--x", `${x}px`);
    section.style.setProperty("--y", `${y}px`);
    const style = getComputedStyle(section);
    const side = parseFloat(style.getPropertyValue("--frame-side"));
    const above = parseFloat(style.getPropertyValue("--frame-top"));
    /** Where a line from the middle meets the frame, some pixels inside it. */
    const meet = (angle: number, inside: number): Point => {
      const [dx, dy] = [Math.sin(angle), -Math.cos(angle)];
      const far = Math.min(
        dx > 0
          ? (box.width - side - inside - x) / dx
          : dx < 0
            ? (side + inside - x) / dx
            : Infinity,
        dy > 0
          ? (box.height - side - inside - y) / dy
          : dy < 0
            ? (above + inside - y) / dy
            : Infinity,
      );
      return [x + dx * far, y + dy * far];
    };
    const at = ([a, b]: Point) => `${a.toFixed(1)} ${b.toFixed(1)}`;
    const rail = (inside: number) =>
      `M${side + inside} ${above + inside}H${box.width - side - inside}V${box.height - side - inside}H${side + inside}Z`;
    const minutes = Array.from({ length: 60 }, (_, i) => (i / 60) * TURN);
    const small = box.width < 700;
    const [from, long, wide] = small ? [12, 20, 2.75] : [18, 40, 5];
    const batons = minutes
      .filter((_, i) => i % 5 === 0)
      .map((angle, i) => {
        const start = meet(angle, from);
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        const size = i % 3 === 0 ? long * 1.2 : long;
        const end: Point = [start[0] - sin * size, start[1] + cos * size];
        const beside = ([a, b]: Point, by: number): Point => [a + cos * by, b + sin * by];
        // Twelve has two of them, as on a watch.
        return (i === 0 ? [-wide * 1.6, wide * 1.6] : [0]).map((by) => {
          const [one, two] = [beside(start, by), beside(end, by)];
          return `<path class="baton-light" d="M${at(one)}L${at(beside(one, -wide))}L${at(beside(two, -wide))}L${at(two)}Z"/><path class="baton-dark" d="M${at(one)}L${at(beside(one, wide))}L${at(beside(two, wide))}L${at(two)}Z"/>`;
        });
      })
      .flat()
      .join("");
    const deep = small ? 5 : 7;
    frame.innerHTML = `<path class="rail" d="${rail(0)}${rail(deep)}${minutes.map((angle) => `M${at(meet(angle, 0))}L${at(meet(angle, deep))}`).join("")}"/><g class="batons">${batons}</g>`;
    brush(box.width, box.height, x, y);
  }

  // ---- The metal: thousands of fine strokes from the middle out ----
  const canvas = find<HTMLCanvasElement>("brush");
  function brush(width: number, height: number, x: number, y: number) {
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const pen = canvas.getContext("2d");
    if (!pen) return;
    pen.scale(scale, scale);
    let seed = 7;
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    pen.lineWidth = 0.55;
    for (let i = 0; i < 9000; i++) {
      const angle = chance() * TURN;
      const from = reach * chance() ** 0.8;
      const to = from + reach * (0.08 + 0.3 * chance());
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const light = chance() > 0.5;
      pen.strokeStyle = `rgb(${light ? "255 255 255" : "0 0 0"} / ${(0.012 + 0.045 * chance()).toFixed(3)})`;
      pen.beginPath();
      pen.moveTo(x + cos * from, y + sin * from);
      pen.lineTo(x + cos * to, y + sin * to);
      pen.stroke();
    }
  }
  let waiting = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(waiting);
    waiting = requestAnimationFrame(drawFrame);
  }).observe(section);

  // The light on the metal moves a little with the pointer, as when a wrist turns.
  if (!calm.matches && matchMedia("(hover: hover)").matches)
    section.addEventListener("pointermove", ({ clientX }) => {
      sheen.style.setProperty("--tilt", `${((clientX / innerWidth - 0.5) * 34).toFixed(1)}deg`);
    });

  // ---- The hands ----
  /** How long the hand has been on its way round, in the time of the device. */
  const since = (hand: Hand) => {
    const now = new Date();
    const second = now.getSeconds() * 1000 + now.getMilliseconds();
    const minute = now.getMinutes() * 60_000 + second;
    return { second, minute, hour: (now.getHours() % 12) * 3_600_000 + minute }[hand];
  };
  const hands = [...section.querySelectorAll<SVGElement>("[data-hand]")].map((element) => {
    const name = element.dataset["hand"] as Hand;
    const turn = element.animate([{ rotate: "0deg" }, { rotate: "360deg" }], {
      duration: LENGTH[name],
      iterations: Infinity,
    });
    return { name, element, turn };
  });
  const set = () => {
    for (const { name, turn } of hands) turn.currentTime = since(name);
  };
  if (calm.matches) for (const { turn } of hands) turn.pause();
  set();
  // A watch in a window shows ten past ten. From there the hands go to the time of the visitor.
  if (!calm.matches)
    for (const { name, element } of hands) {
      const shown = { hour: 305, minute: 60, second: 210 }[name];
      const goal = ((since(name) + 1900) / LENGTH[name]) * 360;
      const way = ((((shown - goal) % 360) + 540) % 360) - 180;
      element.animate([{ transform: `rotate(${way}deg)` }, { transform: "rotate(0deg)" }], {
        duration: 1900,
        easing: "cubic-bezier(0.3, 0, 0.1, 1)",
      });
    }

  // ---- What else follows the clock: the color, the time in words, and the widgets ----
  const clock = find<HTMLTimeElement>("time");
  const zone = find("zone");
  const write = (element: Element | null, words: string) => {
    if (element && element.textContent !== words) element.textContent = words;
  };
  const twelve = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12;
  const lang = twelve ? "en" : "en-u-hc-h23";
  // Every clock on the page has 12 or 24 hours, as the device has.
  document.body.lang = lang;
  const time = new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit" });
  const weekday = new Intl.DateTimeFormat(lang, { weekday: "long" });
  const goal = section.querySelector<HTMLElement>(".widget-goal");
  const meter = goal?.querySelector<HTMLElement>("meter");
  const agenda = section.querySelector(".widget-agenda");
  const events = [...(agenda?.querySelectorAll("li") ?? [])].map((row) => {
    const said = row.querySelector("time");
    const [from = 0, to = 0] = (said?.textContent ?? "").split(" to ").map((words) => {
      const [hour = 0, minute = 0] = words.split(":").map(Number);
      return hour * 60 + minute;
    });
    if (said && twelve)
      said.textContent = [from, to]
        .map((at) => time.format(new Date(2026, 0, 1, Math.floor(at / 60), at % 60)))
        .join(" to ");
    return { row, to };
  });
  const countdown = section.querySelector<HTMLElement>("[data-countdown-to]");
  if (countdown)
    countdown.dataset["countdownTo"] = new Date(new Date().getFullYear() + 1, 0, 1).toISOString();

  let minuteBefore = "";
  function follow() {
    if (calm.matches || document.hidden) set();
    else
      for (const { name, turn } of hands)
        // The clock of the device was changed, or the computer slept.
        if (Math.abs((Number(turn.currentTime) % LENGTH[name]) - since(name)) % LENGTH[name] > 400)
          set();
    const now = new Date();
    const words = time.format(now);
    if (words === minuteBefore) return;
    minuteBefore = words;
    const minutes = now.getHours() * 60 + now.getMinutes();
    const tone = hourTone(now.getHours());
    if (document.body.dataset["hour"] !== tone) {
      document.body.dataset["hour"] = tone;
      for (const wall of document.querySelectorAll<HTMLElement>("[data-wall]"))
        wall.dataset["theme"] = isDark(tone) ? "dark" : "light";
    }
    clock.dateTime = now.toTimeString().slice(0, 5);
    write(clock, words);
    const place = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop() ?? "";
    write(
      zone,
      /^(UTC|GMT|Etc)/.test(place) || !place ? "Your time" : `${place.replaceAll("_", " ")} time`,
    );
    sheen.style.setProperty("--hour", `${(minutes / 720) * 360}deg`);

    const share = minutes / 1440;
    meter?.style.setProperty("--ab-meter-value", share.toFixed(3));
    meter?.setAttribute("value", share.toFixed(2));
    write(goal?.querySelector(".widget-value") ?? null, `${Math.floor(share * 100)}%`);

    write(agenda?.querySelector(".widget-title") ?? null, weekday.format(now));
    write(agenda?.querySelector(".widget-value") ?? null, String(now.getDate()));
    const next = events.findIndex(({ to }) => to > minutes);
    const first = Math.max(0, Math.min(next < 0 ? events.length : next, events.length - 3));
    events.forEach(({ row }, i) => {
      row.hidden = i < first;
      if (i === next) row.setAttribute("aria-current", "time");
      else row.removeAttribute("aria-current");
    });
  }
  follow();
  setInterval(follow, 1000);
  document.addEventListener("visibilitychange", follow);
}
