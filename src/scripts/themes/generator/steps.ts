// What to do with the code: one line for each step, with the names to type set as code.

/** The pieces of a line. Every second one is code. */
export type Step = readonly string[];

/** Fills the first lines of the list. Its last one, the way to the documentation, stays. */
export function tellSteps(list: HTMLElement, steps: readonly Step[]) {
  const last = list.lastElementChild;
  list.replaceChildren(
    ...steps.map((pieces) => {
      const line = document.createElement("li");
      line.append(
        ...pieces.map((piece, index) => {
          if (index % 2 === 0) return piece;
          const code = document.createElement("code");
          code.textContent = piece;
          return code;
        }),
      );
      return line;
    }),
    ...(last ? [last] : []),
  );
}
