import type { ComponentGuide } from "../lib/docs/sample";

const sky = `<span class="[[swap swap-theme]]" aria-hidden="true">{{sun-rays}}{{moon}}</span>`;
const skyAndScreen = `<span class="[[swap swap-theme]]" aria-hidden="true">{{sun-rays}}{{moon}}{{computer}}</span>`;

export const guide: ComponentGuide = {
  lead: "One button that turns into another when you press it, like play and pause.",
  tile: {
    also: "toggle icon flip",
    html: `<button class="btn btn-circle btn-lg">{{sound}}</button>`,
  },
  sheets: ["swap", "dropdown", "menu"],
  samples: [
    {
      title: "Basic",
      code: `<label class="btn btn-primary">
  <input type="checkbox" aria-label="Follow" />
  <span class="[[swap]]" aria-hidden="true"><span>Follow</span><span>Following</span></span>
</label>
<label class="btn btn-circle">
  <input type="checkbox" aria-label="Sound" checked />
  <span class="[[swap]]" aria-hidden="true">{{mute}}{{sound}}</span>
</label>`,
    },
    {
      title: "Menu and close",
      note: "The icon turns when the menu opens.",
      code: `<div class="dropdown">
  <button class="btn btn-circle" popovertarget="places" aria-haspopup="menu" aria-label="Menu">
    <span class="[[swap]]" aria-hidden="true">{{menu}}{{close}}</span>
  </button>
  <div class="dropdown-menu" id="places" popover role="menu" aria-label="Menu">
    <ul class="menu" role="none">
      <li role="none"><a class="menu-item" role="menuitem" href="/home">Home</a></li>
      <li role="none"><a class="menu-item" role="menuitem" href="/orders">Orders</a></li>
      <li role="none"><a class="menu-item" role="menuitem" href="/help">Help</a></li>
    </ul>
  </div>
</div>`,
    },
    {
      title: "Play and pause",
      code: `<button class="btn btn-primary btn-circle btn-lg" id="play" [[aria-pressed="false"]] aria-label="Play">
  <span class="[[swap]]" aria-hidden="true">{{play}}{{pause}}</span>
</button>

<script type="module">
  play.onclick = () => (play.ariaPressed = play.ariaPressed !== "true");
</script>`,
    },
    {
      title: "Light and dark",
      formerly: ["the-light-and-dark-switch"],
      note: "Press it: it switches this page.",
      code: `<label class="btn btn-circle">
  <input type="checkbox" id="night" [[data-theme-switch]] aria-label="Dark theme" />
  ${sky}
</label>

<script type="module">
  import { themeSwitch } from "@abgin/ui/theme-switch";
  [[themeSwitch.mount(night)]];
</script>`,
      live: `<label class="btn btn-circle">
  <input type="checkbox" data-demo="two" aria-label="Dark theme" />
  ${sky}
</label>`,
    },
    {
      title: "Light, dark or the device’s own",
      formerly: ["light-dark-or-the-system-s-own"],
      note: "With a third icon, each press goes one further.",
      code: `<button class="btn btn-circle" id="mode" [[data-theme-switch]] aria-label="Theme">
  ${skyAndScreen}
</button>

<script type="module">
  import { themeSwitch } from "@abgin/ui/theme-switch";
  [[themeSwitch.mount(mode)]];
</script>`,
      live: `<button class="btn btn-circle" data-demo="three" aria-label="Theme">
  ${skyAndScreen}
</button>`,
    },
  ],
  classes: [["Light and dark", "swap-theme"]],
  rows: [
    {
      title: "What turns it",
      points: [
        "A checkbox in the same label.",
        'aria-pressed="true" on the button around it.',
        'aria-expanded="true", which a menu sets by itself when it opens.',
      ],
    },
    {
      title: "No flash on load",
      text: "Put this in the head, before the stylesheets. A page that was dark last time is then dark from its first moment.",
      code: `<script>
  try {
    const choice = localStorage.getItem("abgin-theme");
    const root = document.documentElement;
    const theme = root.dataset.theme || "auto";
    if (choice === "light" || choice === "dark") {
      const family = /^(auto|light|dark)$/.test(theme) ? "" : theme.replace(/-(light|dark)$/, "") + "-";
      root.dataset.theme = family + choice;
    }
  } catch {}
</script>`,
    },
    {
      title: "Accessibility",
      points: [
        "The name stays on the button and doesn’t change. The pressed state says the rest.",
        'Put aria-hidden="true" on the swap, so nobody hears both pieces.',
        "Both pieces share one place, so the button never changes its width.",
        "With reduced motion the pieces only fade.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The pieces turn the other way round.",
    },
  ],
};
