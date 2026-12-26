import { moveResize } from "@abgin/move/resize";
import { moveWindows, openWindow } from "@abgin/move/window";
                                           

export const start        = (page, scope) => {
  const drawings = new Map(
    [...page.querySelectorAll                     ("template[data-draw]")].map((one) => [
      one.dataset["draw"],
      one.innerHTML,
    ]),
  );
  const draw = () => {
    for (const place of page.querySelectorAll             ("[data-icon]")) {
      place.innerHTML = drawings.get(place.dataset["icon"]) ?? "";
      place.firstElementChild?.setAttribute("class", place.className);
      place.replaceWith(...place.children);
    }
  };
  for (const area of page.querySelectorAll             (".move-area")) {
    for (const part of [moveWindows, moveResize]) {
      part.mount(area);
      scope.onDispose(() => {
        part.unmount(area);
      });
    }
    // A window that opens again gets its buttons then, and the dock too.
    scope.track(new MutationObserver(draw)).observe(area, { childList: true, subtree: true });
  }
  draw();

  const studio = page.querySelector             ("#studio");
  const photos = page.querySelector             ('[data-move="photos"]');
  const open = page.querySelector("#open");
  if (studio && photos && open)
    scope.listen(open, "click", () => {
      openWindow(studio, photos);
    });
};
