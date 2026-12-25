import type { Scope } from "@abgin/core/lifecycle";

/** Marks the line of the part you read, in the list beside the page. */
export function mountContents(scope: Scope) {
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".docs-contents a")];
  const parts = links.flatMap((link) => {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    return heading ? [{ link, heading }] : [];
  });
  if (!parts.length) return;

  let waiting = 0;
  const mark = () => {
    waiting = 0;
    // The last heading above the upper third of the screen. At the very end of the page it is the last one of all.
    const line = innerHeight / 3;
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd
      ? parts.at(-1)
      : parts.findLast(({ heading }) => heading.getBoundingClientRect().top < line);
    for (const part of parts) {
      if (part === current) part.link.setAttribute("aria-current", "location");
      else part.link.removeAttribute("aria-current");
    }
  };
  const later = () => {
    waiting ||= requestAnimationFrame(mark);
  };
  scope.listen(window, "scroll", later, { passive: true });
  scope.listen(window, "resize", later);
  scope.onDispose(() => cancelAnimationFrame(waiting));
  mark();
}
