/* global document */
// Runs in the head, before anything is drawn: the desk is light or dark as the rest of the website was set.
(() => {
  try {
    const { theme } = JSON.parse(localStorage.getItem("abgin.website.preferences") || "null") || {};
    if (theme === "light" || theme === "dark")
      document.documentElement.dataset.theme = "simin-" + theme;
  } catch {
    // Storage can be blocked, or hold something else. The desk then follows the device.
  }
})();
