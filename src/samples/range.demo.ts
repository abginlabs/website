/** The number follows the handle. */
export function start(page: HTMLElement) {
  const light = page.querySelector<HTMLInputElement>("#light");
  const shown = page.querySelector<HTMLOutputElement>("#shown");
  light?.addEventListener("input", () => {
    if (shown) shown.value = light.value;
  });
}
