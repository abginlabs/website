/** Only one of the three stays pressed. */
export function start(page: HTMLElement) {
  const buttons = page.querySelectorAll("#view > button");
  for (const button of buttons)
    button.addEventListener("click", () => {
      for (const one of buttons) one.setAttribute("aria-pressed", String(one === button));
    });
}
