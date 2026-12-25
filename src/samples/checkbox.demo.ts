/** One checkbox that stands for the others: checked, not checked, or half. */
export function start(page: HTMLElement) {
  const half = page.querySelector<HTMLInputElement>("#half");
  if (half) half.indeterminate = true;

  const extras = page.querySelector<HTMLElement>("#extras");
  const everything = page.querySelector<HTMLInputElement>("#everything");
  if (!extras || !everything) return;
  const items = [...extras.querySelectorAll<HTMLInputElement>("[name=extras]")];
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
