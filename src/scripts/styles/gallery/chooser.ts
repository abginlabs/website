/** "I'm making ...": shows the answer that belongs to the plan. */
export function chooser(section: HTMLElement) {
  const select = section.querySelector("select");
  const answers = section.querySelectorAll<HTMLElement>("[data-answer]");
  const answer = () => {
    for (const [index, each] of answers.entries()) each.hidden = index !== select?.selectedIndex;
  };
  select?.addEventListener("change", answer);
  answer();
}
