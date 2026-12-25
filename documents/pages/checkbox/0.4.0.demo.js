/** One checkbox that stands for the others: checked, not checked, or half. */
export function start(page             ) {
  const half = page.querySelector                  ("#half");
  if (half) half.indeterminate = true;

  const extras = page.querySelector             ("#extras");
  const everything = page.querySelector                  ("#everything");
  if (!extras || !everything) return;
  const items = [...extras.querySelectorAll                  ("[name=extras]")];
  const show = () => {
    const count = items.filter((item) => item.checked).length;
    everything.checked = count === items.length;
    everything.indeterminate = count > 0 && count < items.length;
  };
  extras.addEventListener("change", ({ target }) => {
    if (target === everything) for (const item of items) item.checked = everything.checked;
    show();
  });
  show();
}
