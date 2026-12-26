                                                   

/** What stands between two parts of the card: the name of the gap, and where to look for its two sides. */
const between = [
  ["Related", ".card-title", ".card-title + p"],
  ["Group", ".card-title + p", ".field"],
  ["Tight", ".field-label", ".input"],
  ["Group", ".field", ".card-actions"],
]         ;

/** Colors the gaps of the card and writes their size beside it, as on the drawing of an architect. */
export function start(page             , scope       ) {
  const board = page.querySelector             (".docs-measured");
  const card = board?.querySelector             (".card");
  const body = card?.querySelector             (".card-body");
  if (!board || !card || !body) return;

  const mark = (kind        ) => {
    const gap = document.createElement("span");
    gap.className = `docs-gap docs-gap-${kind.toLowerCase()}`;
    gap.ariaHidden = "true";
    const words = document.createElement("span");
    gap.append(words);
    board.append(gap);
    return { gap, words, kind };
  };
  const inside = mark("Inside");
  const marks = between.map(([kind, from, to]) => ({
    ...mark(kind),
    from: body.querySelector(from),
    to: body.querySelector(to),
  }));

  const draw = () => {
    const origin = board.getBoundingClientRect();
    const place = ({ gap, words, kind }                         , top        , bottom        , box         ) => {
      gap.style.insetBlockStart = `${String(top - origin.top)}px`;
      gap.style.blockSize = `${String(bottom - top)}px`;
      gap.style.insetInlineStart = `${String(box.left - origin.left)}px`;
      gap.style.inlineSize = `${String(box.width)}px`;
      words.textContent = `${kind} ${String(Math.round((bottom - top) * 10) / 10)}`;
    };
    const outer = card.getBoundingClientRect();
    for (const one of marks)
      if (one.from && one.to)
        place(one, one.from.getBoundingClientRect().bottom, one.to.getBoundingClientRect().top, outer);
    const first = body.firstElementChild;
    if (!first) return;
    // The space inside starts under the line of the card, and is as round as the card.
    place(inside, body.getBoundingClientRect().top, first.getBoundingClientRect().top, outer);
    const corner = getComputedStyle(card).borderStartStartRadius;
    inside.gap.style.borderRadius = `${corner} ${corner} 0 0`;
  };

  const watch = new ResizeObserver(draw);
  watch.observe(board);
  watch.observe(body);
  // A slider can move the parts without changing the size of the card.
  const changed = new MutationObserver(draw);
  changed.observe(card, { attributes: true, attributeFilter: ["style"] });
  scope.onDispose(() => {
    watch.disconnect();
    changed.disconnect();
  });
  void document.fonts.ready.then(draw);
}
