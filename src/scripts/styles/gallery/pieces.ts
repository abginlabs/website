/** The small things the pieces of apps do when somebody tries them. */
export function pieces(page: Document) {
  const pressed = (button: HTMLElement) => {
    const now = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(now));
    return now;
  };
  const pause = page.querySelector<HTMLElement>("[data-pause]");
  pause?.addEventListener("click", () => {
    pause.setAttribute("aria-label", pressed(pause) ? "Play" : "Pause");
  });
  const record = page.querySelector<HTMLElement>("[data-record]");
  record?.addEventListener("click", () => {
    const lamp = record.closest(".piece")?.querySelector(".badge");
    if (lamp) lamp.textContent = pressed(record) ? "Recording" : "Ready";
  });
  const lesson = page.querySelector<HTMLElement>("[data-lesson]");
  lesson?.addEventListener("click", ({ target }) => {
    const answer = (target as Element).closest<HTMLElement>("[data-right]");
    const said = lesson.querySelector("[role=status]");
    const done = lesson.querySelector("meter");
    if (!answer || !said || !done) return;
    const right = answer.dataset["right"] === "true";
    done.value = right ? 4 : 3;
    said.textContent = right ? "Yes, seven. You counted well." : "Almost. Count them once more.";
  });
}
