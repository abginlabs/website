/** Another color takes the ring away from the swatches. */
export function start(page             ) {
  const tag = page.querySelector("#tag");
  tag?.querySelector("[type=color]")?.addEventListener("input", () => {
    for (const swatch of tag.querySelectorAll                  ("[type=radio]")) swatch.checked = false;
  });
}
