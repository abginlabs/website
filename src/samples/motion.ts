import type { ComponentGuide } from "../lib/docs/sample";

const springs = ["snappy", "smooth", "bouncy"] as const;
const track = (spring: string, name: string) =>
  `<span>${name}</span><div class="docs-track"><i style="transition: translate calc(var(--ab-spring-${spring}-duration) * var(--ab-motion-scale)) var(--ab-spring-${spring})"></i></div>`;

export const guide: ComponentGuide = {
  lead: "Things in Abgin move like things with weight. Every component does it by itself, and your own can do the same.",
  sheets: ["tile", "list"],
  samples: [
    {
      title: "Basic",
      note: "Three springs. Each style has its own idea of them: Clay bounces, Skeuo stops like a key.",
      wide: true,
      plain: true,
      code: `<div class="ball"></div>

<style>
  .ball {
    transition: translate
      calc([[var(--ab-spring-snappy-duration)]] * var(--ab-motion-scale))
      [[var(--ab-spring-snappy)]];
  }
  .ball:hover {
    translate: 4rem;
  }
</style>`,
      live: `<div class="docs-tracks">${springs
        .map((spring) => track(spring, spring.charAt(0).toUpperCase() + spring.slice(1)))
        .join("")}</div>
<div><button class="btn" id="move">Move</button></div>`,
    },
    {
      title: "Come and go together",
      formerly: ["things-that-belong-together-move-together"],
      note: "What belongs together arrives one after another in a blink. What leaves goes to one side, and the rest closes the gap.",
      wide: true,
      code: `<button class="btn" id="add">Add three</button>
<button class="btn" id="clear">Clear</button>
<ul class="list" id="guests"></ul>

<script type="module">
  import { [[enterTogether, leaveTogether]] } from "@abgin/core/motion";

  const guests = document.querySelector("#guests");
  const row = (name) => {
    const item = document.createElement("li");
    item.className = "list-item";
    item.innerHTML = '<span class="list-title"></span>';
    item.firstChild.textContent = name;
    return item;
  };

  document.querySelector("#add").onclick = () => {
    const rows = ["Mina", "Omid", "Sara"].map(row);
    guests.append(...rows);
    [[enterTogether(rows)]];
  };
  document.querySelector("#clear").onclick = () => {
    [[leaveTogether(guests.children)]];
  };
</script>`,
      live: `<div class="docs-row">
  <button class="btn" id="add">Add three</button>
  <button class="btn" id="clear">Clear</button>
</div>
<ul class="list docs-guests" id="guests" aria-label="Guests"></ul>`,
    },
    {
      title: "Change places",
      note: "Change the page, and every piece glides from its old place to its new one.",
      wide: true,
      code: `<button class="btn" id="mix">Mix</button>
<div class="letters">
  <span class="tile">A</span>
  <span class="tile">B</span>
  <span class="tile">G</span>
  <span class="tile">I</span>
  <span class="tile">N</span>
</div>

<script type="module">
  import { [[moveTogether]] } from "@abgin/core/motion";

  const letters = document.querySelector(".letters");

  document.querySelector("#mix").onclick = () => {
    const tiles = [...letters.children];
    [[moveTogether(tiles, () => letters.append(tiles[2], tiles[0]))]];
  };
</script>`,
      live: `<div class="docs-row"><button class="btn" id="mix">Mix</button></div>
<div class="docs-row" id="letters">${[..."ABGIN"].map((letter) => `<span class="tile">${letter}</span>`).join("")}</div>`,
    },
    {
      title: "Less motion",
      note: "The same button and the same spring, but it is there at once. Abgin does this by itself when people ask their system for less motion.",
      wide: true,
      plain: true,
      code: `<div [[data-motion="reduced"]]>
  <div class="ball"></div>
</div>`,
      live: `<div class="docs-tracks" data-motion="reduced">${track("snappy", "Snappy")}</div>
<div><button class="btn" id="jump">Move</button></div>`,
    },
  ],
  settings: [
    [
      "--ab-spring-snappy",
      "Quick and sure, for a switch or a press. Its time is --ab-spring-snappy-duration.",
    ],
    ["--ab-spring-smooth", "Calm, for something big such as a sheet."],
    ["--ab-spring-bouncy", "Goes a little too far and comes back, for a small joy."],
    ["--ab-duration-fast", "120 ms, for a change of color."],
    ["--ab-duration-normal", "200 ms, for something that opens."],
    ["--ab-duration-slow", "320 ms, for something that crosses the screen."],
    ["--ab-ease-standard", "The curve that goes with these times."],
    ["--ab-motion-stagger", "The time between two things of a group."],
    ["--ab-motion-scale", "1, and 0 for less motion. Multiply every time of your own by it."],
    ["data-motion", "reduced, for a part that has to stay calm for everyone."],
  ],
  rows: [
    {
      title: "Which spring to choose",
      points: [
        "Take snappy when you don't know. It suits nearly everything.",
        "Take smooth when a big part of the screen moves.",
        "Keep bouncy for something people are glad about, such as a like.",
      ],
    },
    {
      title: "In a theme",
      text: "One number makes everything slower or faster.",
      code: `{
  "name": "ocean",
  "light": { "primary": "oklch(62% 0.21 255)" },
  [["motion": { "speed": 1.2 }]]
}`,
    },
    {
      title: "Accessibility",
      points: [
        "Movement helps people see what changed. Nothing should be known from movement alone.",
        "Move the keyboard focus before its row leaves the page.",
        "Nothing in Abgin flashes, and only a spinner keeps moving.",
      ],
    },
  ],
};
