/* global document, location, window */
(() => {
  const script = document.currentScript;
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const localAppearance = script?.hasAttribute("data-local-appearance");
  const embedded = window.parent !== window;

  function applyPreferences(theme, appearance) {
    if (["auto", "light", "dark"].includes(theme)) root.dataset.theme = theme;
    if (!localAppearance && ["standard", "glass"].includes(appearance)) {
      root.dataset.appearance = appearance;
    }
  }

  applyPreferences(query.get("theme"), query.get("appearance"));
  if (!embedded) return;
  root.dataset.exampleEmbedded = "";

  // Full-example links can navigate within the frame. Use the same-origin parent preference before paint.
  try {
    const preferences = window.parent.document.documentElement.dataset;
    applyPreferences(preferences.theme, preferences.appearance);
  } catch {
    // Cross-origin parents cannot read or set the document's preferences.
  }
  window.addEventListener("message", (event) => {
    if (
      event.origin === location.origin &&
      event.source === window.parent &&
      event.data?.type === "abgin:example-preferences"
    ) {
      applyPreferences(event.data.theme, event.data.appearance);
    }
  });

  const anchor = query.get("focus");
  if (!anchor || !/^[a-z][a-z0-9-]*$/.test(anchor)) return;
  window.addEventListener(
    "load",
    () => {
      const element = document.getElementById(anchor);
      if (!element) return;
      // Closed dialogs and popovers start at their visible trigger. A hidden activity indicator starts at its task.
      const trigger = Array.from(
        document.querySelectorAll(`[commandfor="${anchor}"], [popovertarget="${anchor}"]`),
      ).find((candidate) => candidate.getClientRects().length > 0);
      const specimen =
        element.getClientRects().length > 0 ? element : (trigger ?? element.closest("section"));
      if (!specimen) return;
      specimen.setAttribute("data-example-focus", anchor);
      if (query.get("view") === "compact" && specimen.closest("main")) {
        root.dataset.exampleCompact = "";
        return;
      }
      const context = specimen.closest(".field, .card") ?? specimen;
      const top = window.scrollY + context.getBoundingClientRect().top - 16;
      window.scrollTo({ top, behavior: "instant" });
    },
    { once: true },
  );
})();
