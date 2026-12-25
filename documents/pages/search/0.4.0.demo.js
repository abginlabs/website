/** Shows only the cities with the text in their name. */
export function start(page             ) {
  const form = page.querySelector                 ("#find");
  const cities = page.querySelectorAll             ("#cities > li");
  const show = (text        ) => {
    for (const city of cities) city.hidden = !city.textContent.toLowerCase().includes(text.toLowerCase());
  };
  form?.addEventListener("input", ({ target }) => {
    show((target                    ).value);
  });
  form?.addEventListener("reset", () => {
    show("");
  });
}
