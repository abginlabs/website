/** The bar lies on the first picture, leaves on the way down, and comes back as soon as somebody turns around. */
export function bar(top: HTMLElement) {
  /** So much has to be scrolled one way before it counts as a turn. A trembling finger doesn't. */
  const turn = 8;
  let last = Math.max(scrollY, 0);
  let past = last > turn;
  let away = past;
  const show = () => {
    top.toggleAttribute("data-past", past);
    top.toggleAttribute("data-away", away);
  };
  top.toggleAttribute("data-returns", true);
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
    away = past && down > 0;
    if (past !== wasPast || away !== wasAway) show();
  };
  addEventListener("scroll", move, { passive: true });
}
