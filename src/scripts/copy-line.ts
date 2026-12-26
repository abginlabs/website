// Every line of code with a copy sign copies itself, and says so for a moment.
for (const line of document.querySelectorAll<HTMLButtonElement>("[data-copy-line]")) {
  const said = line.querySelector<HTMLElement>("[role=status]")!;
  let rest: ReturnType<typeof setTimeout> | undefined;
  line.addEventListener("click", async () => {
    clearTimeout(rest);
    try {
      await navigator.clipboard.writeText(line.dataset["copyLine"] ?? "");
      line.dataset["copied"] = "";
      said.textContent = "Copied";
    } catch {
      // The browser said no, so select it for them.
      getSelection()?.selectAllChildren(line.querySelector("code")!);
      said.textContent = "Selected";
    }
    rest = setTimeout(() => {
      delete line.dataset["copied"];
      said.textContent = "";
    }, 1800);
  });
}
