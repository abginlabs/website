/* global customElements, document, HTMLElement, window */
// Runs in the head, before anything is drawn: light or dark for the page, and the chosen style and theme for the
// components on it. `<docs-stage>` is where a component stands; it puts on the chosen look the moment it appears, so a
// page never shows one look first and another one after.
(() => {
  const root = document.documentElement;
  const files = JSON.parse(document.currentScript.dataset.files);
  // A page about one style always needs it, whatever was chosen for the others.
  const { always } = document.currentScript.dataset;
  const pageKey = "abgin.website.preferences";
  const lookKey = "abgin.docs.look";
  const first = { style: "standard", theme: "abgineh", kind: "box" };

  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") || {};
    } catch {
      // Storage can be blocked, or hold something else. The page then starts as it is.
      return {};
    }
  }
  function saved() {
    const { style, theme, kind } = read(lookKey);
    return {
      style: Object.hasOwn(files.styles, style) ? style : first.style,
      theme: Object.hasOwn(files.themes, theme) ? theme : first.theme,
      kind: files.kinds.includes(kind) ? kind : first.kind,
    };
  }

  const loading = new Map();
  function loadFile(href) {
    if (!loading.has(href)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.setAttribute("blocking", "render");
      loading.set(
        href,
        new Promise((resolve, reject) => {
          link.onload = () => resolve();
          link.onerror = () => {
            loading.delete(href);
            link.remove();
            reject(new Error("The file " + href + " of a look could not be loaded."));
          };
        }),
      );
      document.head.append(link);
    }
    return loading.get(href);
  }
  // Glass keeps the looks of some components in files of their own, so a style can have more than one.
  const load = (kind, name) => Promise.all([files[kind][name] ?? []].flat().map(loadFile));

  let look = saved();
  function dress(stage) {
    const mode = root.dataset.theme;
    stage.dataset.style = stage.dataset.as || look.style;
    // The kind of the text fields, on the pages about them.
    if (stage.hasAttribute("data-kinds")) {
      stage.classList.remove(...files.kinds.map((name) => "field-" + name));
      if (look.kind !== first.kind) stage.classList.add("field-" + look.kind);
    }
    if (look.theme === first.theme) stage.dataset.theme = mode;
    else stage.dataset.theme = mode === "auto" ? look.theme : look.theme + "-" + mode;
  }
  function dressAll() {
    root.dataset.lookStyle = look.style;
    root.dataset.lookTheme = look.theme;
    root.dataset.lookKind = look.kind;
    for (const stage of document.querySelectorAll("docs-stage")) dress(stage);
    root.dispatchEvent(new CustomEvent("docs:look"));
  }

  let turn = 0;
  async function wear(next) {
    const mine = ++turn;
    await Promise.all([load("styles", next.style), load("themes", next.theme)]);
    if (mine !== turn) return;
    look = next;
    dressAll();
  }

  window.abginDocs = {
    get look() {
      return look;
    },
    /** Changes the components, once the files of the new look are here. */
    async choose(change) {
      const next = { ...look, ...change };
      await wear(next);
      try {
        localStorage.setItem(lookKey, JSON.stringify(next));
      } catch {
        // The choice still holds for this page.
      }
    },
    /** Light, dark, or `auto` for the device's own, for the page and everything on it. */
    setMode(mode) {
      root.dataset.theme = mode;
      dressAll();
    },
    /** Takes over the look of another page, such as the one that shows this page in a frame. */
    match(mode, other) {
      root.dataset.theme = mode;
      return wear({ ...other });
    },
    /** Reads the saved choices again, after another tab changed them. */
    restore() {
      const { theme } = read(pageKey);
      root.dataset.theme = theme === "light" || theme === "dark" ? theme : "auto";
      return wear(saved());
    },
    /** More files for a style, for a page that learns later what is on it. */
    add(style, more) {
      files.styles[style] = [files.styles[style], more].flat();
    },
    /** Fetches every style ahead, for the pictures in the menu, and the themes a sample asks for. */
    prepare: (themes = []) =>
      Promise.allSettled([
        ...Object.keys(files.styles).map((name) => load("styles", name)),
        ...themes.map((name) => load("themes", name)),
      ]),
  };

  const { theme } = read(pageKey);
  if (theme === "light" || theme === "dark") root.dataset.theme = theme;
  root.dataset.lookStyle = look.style;
  root.dataset.lookTheme = look.theme;
  root.dataset.lookKind = look.kind;
  wear(look).catch(() => wear(first));
  if (always) load("styles", always).catch(() => {});

  customElements.define(
    "docs-stage",
    class extends HTMLElement {
      connectedCallback() {
        dress(this);
      }
    },
  );
})();
