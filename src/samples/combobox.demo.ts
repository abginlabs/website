const everyone = [
  "Aida Moradi",
  "Bahar Soltani",
  "Dariush Azizi",
  "Kian Rostami",
  "Leila Ahmadi",
  "Mina Rahimi",
  "Navid Karimi",
  "Omid Sadeghi",
  "Parisa Naderi",
  "Tara Jalali",
];

/** Answers like a server would, after a short while, and only for the last question. */
export function start(page: HTMLElement) {
  const ask = page.querySelector<HTMLElement>("#ask");
  const person = page.querySelector<HTMLSelectElement>("#person");
  if (!ask || !person) return;
  let last = 0;
  ask.addEventListener("abgin:options", (event) => {
    const { query } = (event as CustomEvent<{ query: string }>).detail;
    const mine = ++last;
    setTimeout(() => {
      if (mine !== last) return;
      const found = everyone.filter((name) => name.toLowerCase().includes(query.toLowerCase()));
      const chosen = [...person.selectedOptions].map(({ text }) => text);
      for (const option of [...person.options])
        if (!option.selected && option.value) option.remove();
      person.append(
        ...found.filter((name) => !chosen.includes(name)).map((name) => new Option(name)),
      );
    }, 600);
  });
}
