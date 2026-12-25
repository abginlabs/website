/** The big switch: on or off, made of one style or another. The next photograph is loaded before the last one goes. */
export function flip(section: HTMLElement, bar: HTMLElement | null) {
  const scene = section.querySelector<HTMLElement>("[data-picture]")?.parentElement;
  const hand = section.querySelector<HTMLButtonElement>("[role=switch]");
  if (!scene || !hand) return;
  const pictures = JSON.parse(section.dataset["pictures"] ?? "{}") as Record<string, string>;
  const high = matchMedia("(max-aspect-ratio: 1/1)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const loaded = new Map<string, Promise<HTMLImageElement>>();
  let made = section.dataset["made"] ?? "";
  let on = true;
  let turn = 0;

  const load = (style: string, lit: boolean) => {
    const url = pictures[`${style}-${high.matches ? "tall" : "wide"}-${lit ? "on" : "off"}`] ?? "";
    let wait = loaded.get(url);
    if (!wait) {
      const image = new Image();
      image.alt = "";
      image.src = url;
      wait = image.decode().then(() => image);
      wait.catch(() => loaded.delete(url));
      loaded.set(url, wait);
    }
    return wait;
  };
  const show = async () => {
    const now = ++turn;
    hand.setAttribute("aria-checked", String(on));
    try {
      const image = (await load(made, on)).cloneNode() as HTMLImageElement;
      if (now !== turn) return;
      document.body.dataset["room"] = on ? "on" : "off";
      section.style.setProperty("--sky", `var(--sky-${made}-${on ? "on" : "off"})`);
      const before = [...scene.querySelectorAll("img, picture")].filter((old) => old !== image);
      hand.before(image);
      const fade = image.animate(
        { opacity: [0, 1] },
        { duration: calm.matches ? 0 : 420, easing: "ease-out" },
      );
      await fade.finished;
      for (const old of before) old.remove();
    } catch {
      // The photograph did not arrive. The last one stays.
    }
  };

  hand.addEventListener("click", () => {
    on = !on;
    void show();
  });
  hand.addEventListener("pointerenter", () => void load(made, !on).catch(() => {}));
  for (const input of section.querySelectorAll<HTMLInputElement>("[name=made]")) {
    // A browser that comes back to the page remembers the choice.
    if (input.checked) made = input.value;
    input.parentElement?.addEventListener(
      "pointerenter",
      () => void load(input.value, on).catch(() => {}),
    );
    input.addEventListener("change", () => {
      made = input.value;
      tell();
      void show();
    });
  }
  const tell = () => {
    for (const belief of section.querySelectorAll<HTMLElement>("[data-for]"))
      belief.hidden = belief.dataset["for"] !== made;
  };
  high.addEventListener("change", () => void show());
  if (made !== section.dataset["made"]) {
    tell();
    void show();
  }
  if (bar)
    new IntersectionObserver(([seen]) =>
      bar.toggleAttribute("data-past", !seen?.isIntersecting),
    ).observe(section.querySelector(".switch-words")!);
}
