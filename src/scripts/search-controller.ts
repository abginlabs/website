import type { Scope } from "@abgin/core/lifecycle";

export function mountDocumentationSearch(scope: Scope) {
  const trigger = document.querySelector<HTMLButtonElement>("[data-search-trigger]");
  const dialog = document.querySelector<HTMLDialogElement>("[data-documentation-search]");
  const input = dialog?.querySelector<HTMLInputElement>("[data-search-input]");
  if (!trigger || !dialog || !input || typeof dialog.showModal !== "function") return;

  const shortcut = document.querySelector("[data-search-shortcut]");
  if (shortcut && navigator.userAgent.includes("Mac")) shortcut.textContent = "⌘ K";

  const load = () =>
    scope
      .settle(() => import("./search-dialog"))
      .then(({ mountSearchDialog }) => mountSearchDialog(dialog, input, scope));
  let loading: ReturnType<typeof load> | undefined;
  let opening = false;

  const open = (opener: HTMLElement) => {
    if (dialog.open) {
      input.focus();
      return;
    }
    if (opening || document.querySelector("dialog[open]")) return;
    opening = true;
    loading ??= load();
    void loading
      .then((controller) => {
        if (scope.disposed || document.querySelector("dialog[open]")) return;
        const appearance = document.getElementById("appearance-settings");
        if (appearance?.hidePopover && appearance.matches(":popover-open"))
          appearance.hidePopover();
        controller.open(opener);
      })
      .catch(() => {
        loading = undefined;
        if (scope.disposed || document.querySelector("dialog[open]")) return;
        for (const panel of dialog.querySelectorAll<HTMLElement>("[data-search-state]")) {
          panel.hidden = panel.dataset["searchState"] !== "failure";
        }
        dialog.dataset["searchStatus"] = "failure";
        const retry = dialog.querySelector<HTMLElement>("[data-search-retry]");
        if (retry) retry.hidden = true;
        dialog.showModal();
      })
      .finally(() => {
        opening = false;
      });
  };

  scope.listen(trigger, "click", () => open(trigger));
  // A pointer on the button is a good sign, so the window is ready by the time it presses.
  scope.listen(trigger, "pointerenter", () => {
    if (!loading) {
      loading = load();
      loading.catch(() => (loading = undefined));
    }
  });
  // Other openers, such as the search button of the tab bar on phones.
  for (const opener of document.querySelectorAll<HTMLElement>("[data-search-open]")) {
    scope.listen(opener, "click", () => open(opener));
    opener.hidden = false;
  }
  scope.listen(window, "keydown", (keydown) => {
    const event = keydown as KeyboardEvent;
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      event.altKey ||
      event.shiftKey ||
      event.ctrlKey === event.metaKey ||
      event.key.toLowerCase() !== "k"
    ) {
      return;
    }
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']"))
    ) {
      return;
    }
    if (!dialog.open && document.querySelector("dialog[open]")) return;
    event.preventDefault();
    const opener = document.activeElement;
    open(opener instanceof HTMLElement && opener !== document.body ? opener : trigger);
  });
  scope.onDispose(() => {
    if (dialog.open) dialog.close();
  });
  trigger.hidden = false;
}
