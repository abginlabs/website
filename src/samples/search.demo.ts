/** Shows only the cities with the text in their name. */
export function start(page: HTMLElement) {
  const form = page.querySelector<HTMLFormElement>("#find");
  const cities = page.querySelectorAll<HTMLElement>("#cities > li");
  const show = (text: string) => {
    for (const city of cities)
      city.hidden = !city.textContent.toLowerCase().includes(text.toLowerCase());
  };
  form?.addEventListener("input", ({ target }) => show((target as HTMLInputElement).value));
  form?.addEventListener("reset", () => show(""));
}
