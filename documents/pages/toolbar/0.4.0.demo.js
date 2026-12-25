                                                   

/** Bold, italic and the others stay on until the next press. */
export function start(page             , scope       ) {
  for (const button of page.querySelectorAll("docs-stage [aria-pressed]"))
    scope.listen(button, "click", () => {
      button.setAttribute("aria-pressed", String(button.ariaPressed !== "true"));
    });
}
