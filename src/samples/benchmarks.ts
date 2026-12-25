import type { ComponentGuide } from "../lib/docs/sample";

// Less blur than usual, so everyone can see when the picture starts to bend.
const pane = `<div class="card" data-surface="overlay" data-quality="lite" style="--ab-optics-blur: 1px; --ab-optics-tint: 0.35; --ab-optics-bevel: 28px; --ab-optics-thickness: 34px"><div class="card-body"></div></div>`;

export const guide: ComponentGuide = {
  lead: "What Abgin weighs, and how fast its glass is on the device in your hands.",
  samples: [
    {
      title: "CSS on a page",
      note: "A page loads only the components it has.",
      sizes: "pages",
      code: "",
    },
    {
      title: "Another style",
      note: "This much more than Standard, for every component together.",
      sizes: "styles",
      code: "",
    },
    {
      title: "Scripts",
      note: "Each one comes when a page has something for it to do. Most components have none.",
      sizes: "scripts",
      code: "",
    },
    {
      title: "Speed of the glass",
      note: "Six panes on a picture that never stops, for two seconds each. That is more than most pages ask for.",
      photo: "garden",
      deviceTest: true,
      code: "",
      live: `<div class="docs-panes">${pane.repeat(6)}</div>`,
    },
  ],
  rows: [
    {
      title: "How the sizes are measured",
      points: [
        "In the packages this website uses, each time it is built. A new release brings its own numbers.",
        "As a browser gets them: without spaces, and packed with Brotli.",
        "A script is counted with everything it needs, except the first one, which all of them share.",
      ],
    },
    {
      title: "How the speed is measured",
      points: [
        "The page counts the pictures your screen really shows, and compares them with what it can show.",
        "Nothing is sent anywhere.",
        "Other open pages and a low battery make every page slower. Test twice.",
      ],
    },
    {
      title: "What keeps it fast",
      points: [
        "Glass that stands still costs nothing: nothing is drawn until something moves.",
        "On a slow device the glass takes a simpler form by itself, unless you chose one.",
        "Every size has a limit, and a change that goes over it can’t be merged.",
      ],
    },
  ],
};
