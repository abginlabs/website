// The bar lies on the first picture, leaves on the way down, and comes back as soon as somebody turns around. It has its
// ground from the first bit of scrolling on, so no words ever run through it.
const siteBar = document.querySelector<HTMLElement>("[data-top]");

/** So much has to be scrolled one way before it counts as a turn. A trembling finger doesn't. */
const turn = 8;

function follow(bar: HTMLElement) {
  let last = Math.max(scrollY, 0);
  let past = last > turn;
  let away = past;
  /** A link on the page is on its way to its place. The bar stays, so that the place begins right below it. */
  let jump = false;
  const show = () => {
    bar.toggleAttribute("data-past", past);
    bar.toggleAttribute("data-away", away);
  };
  bar.toggleAttribute("data-returns", true);
  show();

  const move = () => {
    // Some browsers pull the page past its ends and let it spring back. That is no scrolling.
    const end = document.documentElement.scrollHeight - innerHeight;
    const now = Math.min(Math.max(scrollY, 0), end);
    const down = now - last;
    if (now > turn && Math.abs(down) < turn) return;
    last = now;
    const [wasPast, wasAway] = [past, away];
    // At the very top it lies on the picture again, with nothing behind it.
    past = now > turn;
    away = past && down > 0 && !jump;
    if (past !== wasPast || away !== wasAway) show();
  };
  addEventListener("scroll", move, { passive: true });

  let rest: ReturnType<typeof setTimeout> | undefined;
  document.addEventListener("click", ({ target }) => {
    const link = (target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!link || link.pathname !== location.pathname) return;
    jump = true;
    clearTimeout(rest);
    rest = setTimeout(() => (jump = false), 1500);
  });
  // Whoever scrolls on by hand takes over.
  for (const hand of ["wheel", "touchmove"])
    addEventListener(hand, () => (jump = false), { passive: true });
}
if (siteBar) follow(siteBar);
