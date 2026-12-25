import { createScope, type Scope } from "@abgin/core/lifecycle";
import { createAnnouncer } from "@abgin/ui/announce";
import { mountDocumentationSearch } from "../search-controller";
import { mountLooks } from "./looks";
import { mountContents } from "./contents";

const scope = createScope();
scope.listen(window, "pagehide", (event) => {
  if (!(event as PageTransitionEvent).persisted) scope.dispose();
});

function mountCopy(scope: Scope) {
  const announcer = createAnnouncer(scope);
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-docs-copy]")) {
    let rest: ReturnType<typeof setTimeout> | undefined;
    scope.listen(button, "click", async () => {
      clearTimeout(rest);
      try {
        await navigator.clipboard.writeText(button.dataset["docsCopy"] ?? "");
        button.dataset["copied"] = "";
        announcer.announce("Copied");
        rest = setTimeout(() => delete button.dataset["copied"], 1600);
      } catch {
        announcer.announce("The code could not be copied. Select it and copy it by hand.");
      }
    });
  }
}

/** On a small screen the sidebar lies over the page, so a link in it also closes it. */
function mountSidebar(scope: Scope) {
  const menu = document.getElementById("docs-menu");
  if (!menu) return;
  scope.listen(menu, "click", (event) => {
    if ((event.target as Element).closest("a") && menu.matches(":popover-open")) menu.hidePopover();
  });
  // A long list opens at the page you read.
  const current = menu.querySelector<HTMLElement>("[aria-current]");
  if (current && current.offsetTop > menu.clientHeight * 0.8)
    menu.scrollTop = current.offsetTop - menu.clientHeight / 2;
}

mountLooks(scope);
mountSidebar(scope);
mountContents(scope);
mountCopy(scope);
mountDocumentationSearch(scope);

const guide = document.querySelector<HTMLElement>("[data-guide]");
if (guide) void import("./guide").then(({ mountGuide }) => mountGuide(guide, scope));

const tiles = document.querySelector<HTMLElement>("[data-tiles]");
if (tiles) void import("./tiles").then(({ mountTiles }) => mountTiles(tiles, scope));
