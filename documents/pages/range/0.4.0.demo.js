/** The number follows the handle. */
export function start(page             ) {
  const light = page.querySelector                  ("#light");
  const shown = page.querySelector                   ("#shown");
  light?.addEventListener("input", () => {
    if (shown) shown.value = light.value;
  });
}
