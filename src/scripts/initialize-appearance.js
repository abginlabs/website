/* global document, location */
(() => {
  const root = document.documentElement;
  let theme;
  let appearance;
  try {
    const saved = JSON.parse(localStorage.getItem("abgin.website.preferences") || "null");
    theme = saved?.theme;
    appearance = saved?.appearance;
  } catch {
    // Reading remains available when storage is blocked or contains invalid JSON.
  }

  if (theme === "light" || theme === "dark") root.dataset.theme = theme;
  if (new URLSearchParams(location.search).get("appearance") === "standard") {
    appearance = "standard";
  }
  if (appearance === "standard") root.dataset.appearance = "standard";
  if (appearance === "optical") root.setAttribute("data-site-optical", "");
})();
