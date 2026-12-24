// The year is a small world. Turn it, and the card gets dressed for the place it stops at.
import { occasions } from "../../lib/home/occasions";
import { createAir } from "./year/air";
import { allDefs } from "./year/kit";
import { back, bits, dress, hills, land, near } from "./year/scenes";
import { all, calm, find, nextFrame, onSeen } from "./page";

const COUNT = occasions.length;
/** Which occasion a turn stands for; the world goes round, so 6 is 0 again and -1 is the last one. */
const around = (turn: number) => ((turn % COUNT) + COUNT) % COUNT;
/** How many turns it is from one place to another, the short way. */
function apart(place: number, turn: number) {
  const steps = around(place - turn);
  return steps > COUNT / 2 ? steps - COUNT : steps;
}

/** Days until the next time a month and day come around. */
function daysUntil(date: string) {
  const [month = 1, day = 1] = date.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let next = new Date(today.getFullYear(), month - 1, day);
  if (next < today) next = new Date(today.getFullYear() + 1, month - 1, day);
  return Math.round((next.getTime() - today.getTime()) / 86_400_000);
}
function inDays(days: number) {
  if (days === 0) return "today";
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

export async function year(section: HTMLElement) {
  const world = find(section, "[data-world]");
  const wears = find(section, "[data-wears]");
  // One piece in a frame, so the page keeps scrolling while the world is built.
  const add = async (html: string, place = world) => {
    place.insertAdjacentHTML("beforeend", html);
    await nextFrame();
  };
  await add(`<div class="year-skies">${occasions.map(back).join("")}</div>`);
  await add(occasions.map(hills).join("") + `<canvas class="year-air"></canvas>`);
  for (const [index, occasion] of occasions.entries()) await add(land(occasion, index));
  await add(occasions.map(near).join("") + `<span class="year-deep"></span>`);
  await add(occasions.map(dress).join(""), wears);
  // Last, because the drawings above are what fill the list of colors and prints.
  await add(bits());
  await add(allDefs());

  const days = occasions.map(({ date }) => daysUntil(date));
  all(world, "[data-until]").forEach((date, index) => {
    date.textContent = `${date.dataset["when"]}, ${inDays(days[index] ?? 0)}`;
  });

  const choices = all<HTMLInputElement>(section, "[name=occasion]");
  const card = find(section, ".year-card");
  const dressed = find<HTMLInputElement>(section, "[data-dress]");
  const clothes = all<SVGSVGElement>(wears, ".year-wear");
  const small = all<SVGUseElement>(section, ".year-bit use");
  const skies = all(world, ".year-sky");
  const orbs = all<SVGSVGElement>(world, ".year-orb");
  const grounds = all<SVGSVGElement>(world, ".year-land");
  const distant = all<SVGSVGElement>(world, ".year-far");
  const close = all<SVGSVGElement>(world, ".year-near");

  // The year starts at the occasion that comes next.
  const first = days.indexOf(Math.min(...days));
  let turn = first - 1;
  let goal = turn;
  let speed = 0;
  let slow = turn; // The hills follow a little later than the ground.
  let worn = -1;
  let frame = 0;
  let last = 0;
  let grip: { x: number; turn: number; moved: number } | undefined;

  function put(element: SVGSVGElement | undefined, steps: number, degrees: number, reach: number) {
    const visible = Math.abs(steps) < reach;
    element?.toggleAttribute("data-in", visible);
    if (element && visible) element.style.transform = `rotate(${(steps * degrees).toFixed(3)}deg)`;
  }
  function draw() {
    for (let place = 0; place < COUNT; place++) {
      const steps = apart(place, turn);
      put(grounds[place], steps, 60, 1.15);
      put(distant[place], apart(place, slow), 60, 1.15);
      put(close[place], steps, 96, 0.8);
      const sky = skies[place];
      const orb = orbs[place];
      const visible = Math.abs(steps) < 1;
      sky?.toggleAttribute("data-in", visible);
      if (!sky || !orb || !visible) continue;
      // The sky that comes from the right fades in over the one that is there.
      sky.style.opacity = steps > 0 ? (1 - steps).toFixed(3) : "1";
      sky.style.zIndex = steps > 0 ? "1" : "0";
      orb.style.transform = `rotate(${(steps * 44).toFixed(3)}deg)`;
    }
  }
  function undress() {
    worn = -1;
    section.setAttribute("data-bare", "");
    section.setAttribute("data-moving", "");
    for (const piece of clothes) piece.removeAttribute("data-in");
  }
  function wear(place: number) {
    const occasion = occasions[place];
    if (!occasion || worn === place) return;
    worn = place;
    section.removeAttribute("data-moving");
    section.dataset["now"] = occasion.id;
    card.dataset["theme"] = dressed.checked ? occasion.theme : "light";
    clothes.forEach((piece, index) => {
      piece.toggleAttribute("data-in", dressed.checked && index === place);
    });
    for (const use of small) use.setAttribute("href", `#year-bit-${occasion.id}`);
    section.toggleAttribute("data-bare", !dressed.checked);
  }

  function step(now: number) {
    const seconds = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    if (!grip) {
      speed += ((goal - turn) * 26 - speed * 8.6) * seconds;
      turn += speed * seconds;
    }
    slow += (turn - slow) * (1 - Math.exp(-seconds * 5));
    const settled =
      !grip &&
      Math.abs(goal - turn) < 0.0006 &&
      Math.abs(speed) < 0.002 &&
      Math.abs(turn - slow) < 0.001;
    if (settled) {
      turn = slow = goal;
      speed = 0;
    }
    draw();
    if (!grip && Math.abs(goal - turn) < 0.3) wear(around(goal));
    frame = settled ? 0 : requestAnimationFrame(step);
  }
  function run() {
    if (calm.matches) {
      turn = slow = goal;
      speed = 0;
      draw();
      wear(around(goal));
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  }
  function choose(place: number) {
    const choice = choices[place];
    if (choice) choice.checked = true;
  }
  function go(place: number) {
    goal = Math.round(turn) + apart(place, Math.round(turn));
    if (around(goal) !== worn) undress();
    choose(place);
    run();
  }

  choices.forEach((choice, place) => choice.addEventListener("change", () => go(place)));
  dressed.addEventListener("change", () => {
    worn = -1;
    wear(around(goal));
  });

  // Or take the ground in your hand and turn it.
  world.addEventListener("pointerdown", (event) => {
    if (event.button) return;
    grip = { x: event.clientX, turn, moved: 0 };
    world.setPointerCapture(event.pointerId);
  });
  world.addEventListener("pointermove", (event) => {
    if (!grip) return;
    grip.moved = event.clientX - grip.x;
    if (Math.abs(grip.moved) > 6 && worn >= 0) undress();
    speed = 0;
    turn = grip.turn - grip.moved / Math.max(640, innerWidth * 0.9);
    run();
  });
  const release = () => {
    if (!grip) return;
    const { moved, turn: from } = grip;
    grip = undefined;
    if (Math.abs(moved) <= 6) return;
    // A real push goes at least one place further, a small one falls back.
    const steps = Math.max(1, Math.round(Math.abs(turn - from)));
    goal = Math.abs(moved) > 70 ? Math.round(from) - Math.sign(moved) * steps : Math.round(turn);
    choose(around(goal));
    run();
  };
  world.addEventListener("pointerup", release);
  world.addEventListener("pointercancel", release);

  rideAlong(section);

  // The air moves only while someone can see it.
  const air = createAir(find<HTMLCanvasElement>(world, ".year-air"), section);
  let blowing = 0;
  let before = 0;
  let seen = false;
  const blow = (now: number) => {
    const seconds = Math.min(0.05, (now - before) / 1000 || 0.016);
    before = now;
    const occasion = occasions.find(({ id }) => id === section.dataset["now"]);
    if (occasion) air.draw(occasion.id, seconds);
    blowing = seen ? requestAnimationFrame(blow) : 0;
  };
  new ResizeObserver(air.resize).observe(section);
  onSeen(section, (now) => {
    seen = now;
    if (!seen || calm.matches || blowing) return;
    before = performance.now();
    blowing = requestAnimationFrame(blow);
  });

  draw();
  wear(around(first));
  undress();
  choose(first);
  let began = false;
  onSeen(
    section,
    (now) => {
      if (!now || began) return;
      began = true;
      go(first);
    },
    { share: 0.35 },
  );
}

/** The little pictures sit on the slider's thumb and on the switch, and ride along with them. */
function rideAlong(section: HTMLElement) {
  const slider = find(section, "[data-slider]");
  const range = find<HTMLInputElement>(slider, "input");
  const row = find(section, "[data-toggle]");
  const toggle = find<HTMLInputElement>(row, "input");

  const slide = () => {
    const thumb = Math.min(range.offsetHeight || 28, 30);
    const at = (Number(range.value) - Number(range.min)) / (Number(range.max) - Number(range.min));
    slider.style.setProperty("--at", `calc(${thumb / 2}px + (100% - ${thumb}px) * ${at})`);
  };
  const flip = () => {
    const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = toggle;
    row.style.setProperty("--at", `${left + (toggle.checked ? width - height / 2 : height / 2)}px`);
    row.style.setProperty("--ty", `${top + height / 2}px`);
  };
  range.addEventListener("input", slide);
  toggle.addEventListener("change", flip);
  const sizes = new ResizeObserver(() => {
    slide();
    flip();
  });
  sizes.observe(range);
  sizes.observe(toggle);
}
