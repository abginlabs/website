import type { ComponentGuide } from "../lib/docs/sample";

// Less blur and color than usual, so everyone can see the picture bend.
const lens =
  "--ab-optics-blur: 1px; --ab-optics-tint: 0.35; --ab-optics-bevel: 28px; --ab-optics-thickness: 34px; --ab-optics-dispersion: 0.5";

export const guide: ComponentGuide = {
  name: "Glass engine",
  lead: "Glass that bends the picture behind it.",
  sheets: ["toolbar"],
  samples: [
    {
      title: "Turn it on",
      formerly: ["loader"],
      photo: "window",
      code: `<section class="background" data-style="glass">
  <img class="background-media" src="window.jpg" alt="" [[data-backdrop-source]]>
  <div class="background-content">
    <div class="card" [[data-surface="overlay"]]>
      <div class="card-body">Glass</div>
    </div>
  </div>
</section>

<script type="module">
  import "@abgin/css/background.css";
  import surfaces from "@abgin/css/surfaces.json" with { type: "json" };
  import { createGlassLoader } from "@abgin/glass/loader";
  import { webglBackend } from "@abgin/glass/webgl";

  const loader = [[createGlassLoader]]({
    surfaces: surfaces.surfaces,
    backends: [webglBackend],
  });
</script>`,
      live: `<div class="card" data-surface="overlay" data-quality="ultra" data-glass-drag data-size="large" style="${lens}">
  <div class="card-body">Drag me</div>
</div>`,
    },
    {
      title: "Lite, balanced, ultra",
      note: "Lite only blurs, in plain CSS. Balanced also bends. Ultra splits the light into colors too.",
      photo: "garden",
      code: `<div class="card" data-surface="overlay" [[data-quality="lite"]]>
  <div class="card-body">Lite</div>
</div>
<div class="card" data-surface="overlay" [[data-quality="balanced"]]>
  <div class="card-body">Balanced</div>
</div>
<div class="card" data-surface="overlay" [[data-quality="ultra"]]>
  <div class="card-body">Ultra</div>
</div>`,
      live: ["Lite", "Balanced", "Ultra"]
        .map(
          (name) =>
            `<div class="card" data-surface="overlay" data-quality="${name.toLowerCase()}" style="${lens}"><div class="card-body">${name}</div></div>`,
        )
        .join(""),
    },
    {
      title: "Clear, regular, frosted",
      photo: "window",
      code: `<div class="card" data-surface="overlay" [[data-material="clear"]]>
  <div class="card-body">Clear</div>
</div>
<div class="card" data-surface="overlay" [[data-material="regular"]]>
  <div class="card-body">Regular</div>
</div>
<div class="card" data-surface="overlay" [[data-material="frosted"]]>
  <div class="card-body">Frosted</div>
</div>`,
    },
    {
      title: "Make your own",
      photo: "garden",
      code: `<div class="card" data-surface="overlay" style="
  [[--ab-optics-ior: 1.45]];
  [[--ab-optics-bevel: 28px]];
  [[--ab-optics-thickness: 32px]];
  [[--ab-optics-lens: 0.1]];
  [[--ab-optics-blur: 1px]];
  [[--ab-optics-tint: 0.3]];
">
  <div class="card-body">Yours</div>
</div>`,
      live: `<div class="card" data-surface="overlay" data-tuned data-size="large">
  <div class="card-body">Yours</div>
</div>`,
      knobs: [
        { label: "Bend", property: "--ab-optics-ior", min: 1, max: 2, step: 0.01, value: 1.45 },
        {
          label: "Edge",
          property: "--ab-optics-bevel",
          min: 0,
          max: 64,
          step: 1,
          value: 28,
          unit: "px",
        },
        {
          label: "Depth",
          property: "--ab-optics-thickness",
          min: 0,
          max: 64,
          step: 1,
          value: 32,
          unit: "px",
        },
        { label: "Magnify", property: "--ab-optics-lens", min: 0, max: 1, step: 0.01, value: 0.1 },
        {
          label: "Blur",
          property: "--ab-optics-blur",
          min: 0,
          max: 48,
          step: 1,
          value: 1,
          unit: "px",
        },
        { label: "Tint", property: "--ab-optics-tint", min: 0, max: 1, step: 0.01, value: 0.3 },
      ],
    },
    {
      title: "Shapes",
      photo: "window",
      code: `<button class="btn btn-xl btn-square" [[data-glass-shape="circle"]] aria-label="Like">{{like}}</button>
<button class="btn btn-xl" [[data-glass-shape="capsule"]]>Capsule</button>
<button class="btn btn-xl" [[data-glass-shape="squircle"]]>Squircle</button>
<button class="btn btn-xl" [[data-glass-shape="rect"]]>Rect</button>`,
    },
    {
      title: "Drops that join",
      note: "Drag one to the other.",
      photo: "garden",
      code: `<div [[data-glass-group]]>
  <button class="btn btn-xl btn-circle" [[data-glass-drag]] aria-label="Like">{{like}}</button>
  <button class="btn btn-xl btn-circle" [[data-glass-drag]] aria-label="Add">{{plus}}</button>
</div>`,
    },
    {
      title: "Grow from a drop",
      photo: "window",
      code: `<div class="toolbar toolbar-xl" [[data-glass-morph="circle"]]>…</div>

<script type="module">
  // 0 is the drop, 1 is the whole bar.
  loader.controller.motion.animate(toolbar, { [[morph: 1]] });
</script>`,
      live: `<div class="toolbar toolbar-xl" role="toolbar" aria-label="Share" data-glass-morph="circle" data-demo="grow">
  <button class="btn btn-ghost btn-square" aria-label="Like">{{like}}</button>
  <button class="btn btn-ghost btn-square" aria-label="Add">{{plus}}</button>
  <button class="btn btn-ghost btn-square" aria-label="Search">{{search}}</button>
  <button class="btn btn-ghost btn-square" aria-label="Copy">{{copy}}</button>
</div>
<button class="btn btn-xl" data-demo="grow-button">Close</button>`,
    },
    {
      title: "Over something that moves",
      note: "A video works by itself. After drawing on a canvas, tell the engine.",
      photo: "garden",
      code: `<div data-style="glass">
  <canvas width="1140" height="420" [[data-backdrop-source]]></canvas>
  <div class="card" data-surface="overlay">…</div>
</div>

<script type="module">
  draw(canvas);
  loader.controller.[[invalidateSource(canvas)]];
</script>`,
      live: `<div class="card" data-surface="overlay" data-size="large" data-demo="rain" style="${lens}">
  <div class="card-body">Rain</div>
</div>`,
    },
  ],
  settings: [
    [
      "data-quality",
      "lite, balanced or ultra. Left out, it is balanced, and lighter where a device is slow.",
    ],
    ["data-material", "regular, clear or frosted"],
    ["data-glass-shape", "rect, capsule, circle or squircle. Left out, it follows the corners."],
    ["data-glass-group", "On a parent: 2 to 16 pieces flow together."],
    ["data-glass-merge", "off keeps one piece out of its group."],
    ["data-glass-morph", "The shape it grows from"],
    ["data-glass-drag", "x, y or both. It springs back."],
    ["data-glass-motion", "snappy, smooth, bouncy or none"],
    ["--ab-optics-ior", "How strongly it bends, 1 to 2. Starts at 1.45."],
    ["--ab-optics-bevel", "How wide the bent edge is, up to 64px. Starts at 16px."],
    ["--ab-optics-thickness", "How deep the glass is, up to 64px. Starts at 12px."],
    ["--ab-optics-max-shift", "How far the picture may move, up to 64px. Starts at 24px."],
    ["--ab-optics-lens", "How much it magnifies, 0 to 1. Starts at 0.1."],
    ["--ab-optics-blur", "How soft it is, up to 48px. Starts at 6px."],
    ["--ab-optics-tint", "How much color it carries, 0 to 1. Starts at 1."],
    ["--ab-optics-specular", "The bright spot, 0 to 1. Starts at 0.6."],
    ["--ab-optics-rim-light", "The light on the rim, 0 to 1. Starts at 0.4."],
    ["--ab-optics-dispersion", "The colors at the edge in ultra, 0 to 1. Starts at 0.15."],
    ["--ab-light-angle", "Where the light comes from. Starts at -45deg."],
    ["--ab-material-saturation", "How strong the colors behind it look, 0 to 4. Starts at 1.8."],
    ["--ab-material-brightness", "How bright they look, 0 to 4. Starts at 1."],
    ["--ab-material-dim", "Darkens them, 0 to 1. Starts at 0."],
    ["--ab-material-edge-width", "The line around the glass, up to 8px. Starts at 1px."],
    ["--ab-material-min-contrast", "How clearly text must stand out, 4.5 to 21. Starts at 4.5."],
    ["--ab-material-adaptivity", "How much the glass adapts to the picture, 0 to 1. Starts at 1."],
    ["--ab-glass-merge-distance", "How close drops come before they join. Starts at 16px."],
  ],
  rows: [
    {
      title: "When plain CSS takes over",
      text: "The glass stays, only the bending goes. Nothing in your page has to change.",
      points: [
        "The browser has no WebGL 2, or no graphics card behind it.",
        "Someone asked for less transparency, more contrast or their own colors.",
        "The piece is turned or skewed, or it stays in place while the page scrolls under it.",
        "The picture comes from another site that doesn't allow reading it.",
        "Something else lies between the glass and the picture.",
      ],
    },
    {
      title: "What it weighs",
      settings: [
        ["2.7 KB", "The loader, the only part on every page"],
        ["31 KB", "The engine, fetched when there is glass to draw"],
        ["6.1 KB", "The springs, fetched when something can move"],
      ],
    },
    {
      title: "See what it did",
      code: `// "layer" when the engine draws it. Otherwise the reason is here too.
loader.controller.[[inspect(card)]];`,
    },
  ],
};
