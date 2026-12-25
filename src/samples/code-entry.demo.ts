/** Any code is wrong until people start again. */
export function start(page: HTMLElement) {
  const input = page.querySelector<HTMLInputElement>("#again");
  const message = page.querySelector<HTMLElement>("#wrong");
  input?.addEventListener("input", () => {
    const wrong = input.value.length === 6 && input.value !== "482913";
    input.setAttribute("aria-invalid", String(wrong));
    if (message) message.hidden = !wrong;
  });
}
